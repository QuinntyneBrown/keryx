// The stand-in identity provider of a recording stage (tools/video-record/README.md). It speaks
// the part of OpenID Connect the API's staff sign-in uses (discovery, keys, the authorization code
// flow with PKCE) and signs in whoever is chosen on its one page, with no password. It listens on
// this machine only and exists for the life of a stage: never run it anywhere else.
import { createServer } from 'node:http';
import { createHash, createPublicKey, createSign, generateKeyPairSync, randomBytes } from 'node:crypto';

/** The people of a film: one on the staff list, one not. `roles` carries the claim the API's staff policy asks for. */
export const PEOPLE = {
  staff: { sub: 'staff-miriam', name: 'Miriam Okafor', role: 'Editor', roles: ['KeryxStaff'], label: 'Miriam Okafor · Keryx staff' },
  visitor: { sub: 'visitor-daniel', name: 'Daniel Reyes', role: 'Volunteer', roles: [], label: 'Daniel Reyes · not on the staff list' },
};

const b64 = (value) => Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function startIdentity({ port, clientId, redirectUri, now }) {
  const issuer = `http://localhost:${port}`;
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = createPublicKey(privateKey).export({ format: 'jwk' });
  const kid = createHash('sha256').update(jwk.n).digest('base64url').slice(0, 16);
  const sign = (claims) => {
    const input = `${b64({ alg: 'RS256', typ: 'JWT', kid })}.${b64(claims)}`;
    return `${input}.${createSign('RSA-SHA256').update(input).sign(privateKey).toString('base64url')}`;
  };
  const codes = new Map(); // code -> { person, nonce, challenge, expires }
  const send = (response, status, body, headers = {}) => {
    response.writeHead(status, { 'content-type': typeof body === 'string' ? 'text/html; charset=utf-8' : 'application/json', 'cache-control': 'no-store', ...headers });
    response.end(typeof body === 'string' ? body : JSON.stringify(body));
  };
  // The one page: an organisation's account chooser, drawn plainly so nobody takes it for a real provider.
  const chooser = (query) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Choose an account · Stage identity provider</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font:16px/1.5 system-ui,sans-serif;background:#f4f5f7;color:#0e1116;margin:0;display:grid;place-items:center;min-height:100vh}
main{box-sizing:border-box;background:#fff;border:1px solid #e3e5ea;border-radius:16px;padding:32px;width:min(440px,calc(100vw - 32px))}
h1{font-size:20px;margin:0 0 4px}p{margin:0 0 20px;color:#555c69}
button{display:block;width:100%;min-height:52px;margin:0 0 12px;padding:0 16px;font:inherit;text-align:left;border-radius:8px;border:1px solid #cbcfd7;background:#fff;color:#0e1116;cursor:pointer}
button:hover{background:#f4f5f7}small{color:#656c79}</style>
<main><h1>Choose an account</h1>
<p>to continue to Keryx admin</p>
<form method="get" action="/authorize">
${Object.entries(query).map(([k, v]) => `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(v)}">`).join('')}
${Object.entries(PEOPLE).map(([id, person]) => `<button name="as" value="${id}" data-person="${id}">${escapeHtml(person.label)}</button>`).join('\n')}
</form><small>Stage identity provider · this machine only · no password is asked for or kept</small></main></html>`;

  const server = createServer(async (request, response) => {
    const url = new URL(request.url, issuer);
    if (request.method === 'GET' && url.pathname === '/.well-known/openid-configuration') {
      return send(response, 200, {
        issuer, authorization_endpoint: `${issuer}/authorize`, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks`,
        response_types_supported: ['code'], response_modes_supported: ['query'], grant_types_supported: ['authorization_code'],
        subject_types_supported: ['public'], id_token_signing_alg_values_supported: ['RS256'], scopes_supported: ['openid', 'profile'],
        code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['none', 'client_secret_post'],
      });
    }
    if (request.method === 'GET' && url.pathname === '/jwks') {
      return send(response, 200, { keys: [{ kty: 'RSA', use: 'sig', alg: 'RS256', kid, n: jwk.n, e: jwk.e }] });
    }
    if (request.method === 'GET' && url.pathname === '/authorize') {
      const query = Object.fromEntries(url.searchParams);
      if (query.client_id !== clientId || query.redirect_uri !== redirectUri) return send(response, 400, '<p>Unknown client or redirect address.</p>');
      if (query.response_type !== 'code' || query.code_challenge_method !== 'S256' || !query.code_challenge) {
        return send(response, 400, '<p>Only the authorization code flow with PKCE (S256) is supported.</p>');
      }
      const person = PEOPLE[query.as];
      if (!person) return send(response, 200, chooser(query));
      const code = randomBytes(24).toString('base64url');
      codes.set(code, { person, nonce: query.nonce, challenge: query.code_challenge, expires: Date.now() + 60_000 });
      const back = new URL(redirectUri);
      back.searchParams.set('code', code);
      if (query.state) back.searchParams.set('state', query.state);
      return send(response, 302, '', { location: back.toString() });
    }
    if (request.method === 'POST' && url.pathname === '/token') {
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 16_384) return send(response, 413, { error: 'invalid_request' });
      }
      const form = new URLSearchParams(body);
      const grant = codes.get(form.get('code') ?? '');
      codes.delete(form.get('code') ?? '');
      if (form.get('grant_type') !== 'authorization_code' || !grant || grant.expires < Date.now() || form.get('client_id') !== clientId ||
        form.get('redirect_uri') !== redirectUri || createHash('sha256').update(form.get('code_verifier') ?? '').digest('base64url') !== grant.challenge) {
        return send(response, 400, { error: 'invalid_grant' });
      }
      // Real time, not the stage's: the API checks a token's lifetime against the machine's clock
      // (Microsoft.IdentityModel reads DateTime.UtcNow), whatever the stage's clock says.
      const issued = Math.floor(Date.now() / 1000);
      const accessToken = randomBytes(24).toString('base64url');
      const atHash = createHash('sha256').update(accessToken).digest().subarray(0, 16).toString('base64url');
      const { sub, name, role, roles } = grant.person;
      const idToken = sign({ iss: issuer, aud: clientId, sub, name, role, roles, nonce: grant.nonce, at_hash: atHash, iat: issued, nbf: issued - 60, exp: issued + 300 });
      return send(response, 200, { access_token: accessToken, token_type: 'Bearer', expires_in: 300, id_token: idToken });
    }
    return send(response, 404, { error: 'not_found' });
  }).listen(port, '127.0.0.1');
  return { issuer, metadata: `${issuer}/.well-known/openid-configuration`, close: () => { server.closeAllConnections?.(); server.close(); } };
}
