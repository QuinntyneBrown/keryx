#!/usr/bin/env node
// A recording stage (tools/video-record/README.md): the real Keryx on this machine, for one film.
//
//   node tools/video-record/stage/stage.mjs <n> [--keep-database]     start stage n and stay up (Ctrl+C stops it)
//
// What is real: a PostgreSQL database made, migrated and seeded for the stage by Keryx.Cli; the
// API and the worker, built from backend/ and unchanged; the admin app's production build.
// What stands in for the world outside, all on loopback: the sites Keryx collects from
// (world.mjs), the staff identity provider (identity.mjs), the mail service (mail.mjs) and the
// telemetry collector (telemetry.mjs). The API and the worker reach them through the product's
// own contracts: tools/video-record/stage/hook swaps the name resolver, the fetcher's sockets
// and the clock, and nothing else.
//
// The stage prints one line, `ready <json>`, when everything answers, and serves a control
// address (json.control) that a film's shots.ts drives through tools/video-record/shots.ts.
import { execFileSync, spawn } from 'node:child_process';
import { X509Certificate } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer, request as httpRequest } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startIdentity } from './identity.mjs';
import { startMail } from './mail.mjs';
import { startTelemetry } from './telemetry.mjs';
import { hostsTable, startWorld } from './world.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const bin = (project) => path.join(root, 'backend', 'src', project, 'bin', 'Debug', 'net10.0', `${project}.dll`);
const hook = path.join(here, 'hook', 'out', 'Keryx.Stage.Hook.dll');
const appRoot = path.join(root, 'frontend', 'dist', 'admin', 'browser');

/** The addresses of stage n. Every port is on loopback; two stages with different numbers never meet. */
export function addresses(n) {
  const port = { web: 4300 + n, api: 5200 + n, identity: 5300 + n, world: 5400 + n, worldTls: 5500 + n, mail: 2500 + n, telemetry: 4400 + n, control: 4500 + n };
  return {
    n, port, database: `keryx_film_${String(n).padStart(2, '0')}`, folder: path.join(root, '.cache', 'stage', String(n).padStart(2, '0')),
    web: `http://localhost:${port.web}`, api: `http://localhost:${port.api}`, control: `http://localhost:${port.control}`,
  };
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
async function answers(url, tries = 240) {
  for (let i = 0; i < tries; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`${url} did not answer`);
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.png': 'image/png' };

/**
 * The admin app's origin: its production build, and /admin/v1 passed to the API as a TLS-ending
 * proxy would pass it (tools/deploy/configuration.md, "HTTPS and proxies"). The sign-in redirect
 * and its callback go through untouched, so the address the identity provider returns to is this
 * origin as the browser sees it.
 */
function startAdmin(stage) {
  return createServer((request, response) => {
    const url = new URL(request.url ?? '/', stage.web);
    if (url.pathname.startsWith('/admin/v1')) {
      const plain = url.pathname === '/admin/v1/auth/sign-in' || url.pathname === '/admin/v1/auth/callback';
      const upstream = httpRequest({ host: '127.0.0.1', port: stage.port.api, method: request.method, path: request.url,
        headers: { ...request.headers, ...(plain ? {} : { 'x-forwarded-proto': 'https' }) } }, (answer) => {
        response.writeHead(answer.statusCode ?? 502, answer.headers);
        answer.pipe(response);
      });
      upstream.on('error', () => { response.writeHead(502).end(); });
      request.pipe(upstream);
      return;
    }
    let file = path.normalize(path.join(appRoot, decodeURIComponent(url.pathname)));
    if (!file.startsWith(appRoot) || !existsSync(file) || !statSync(file).isFile()) file = path.join(appRoot, 'index.html');
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  }).listen(stage.port.web, '127.0.0.1');
}

export async function startStage(n, { keepDatabase = false, log = console.log } = {}) {
  const stage = addresses(n);
  for (const needed of [bin('Keryx.Api'), bin('Keryx.Worker'), bin('Keryx.Cli'), hook, path.join(appRoot, 'index.html')]) {
    if (!existsSync(needed)) throw new Error(`${path.relative(root, needed)} is missing: build the backend, the hook and the admin app first (tools/video-record/README.md)`);
  }
  mkdirSync(stage.folder, { recursive: true });
  const file = (name) => path.join(stage.folder, name);

  // The stage's clock: real time moved by `offset` seconds. The hook reads the same file.
  let offset = 0;
  const now = () => new Date(Date.now() + offset * 1000);
  // Written to a side file and renamed over, so the hook never reads a half-written clock.
  const setClock = (seconds) => { offset = seconds; writeFileSync(`${file('clock')}.next`, String(seconds)); renameSync(`${file('clock')}.next`, file('clock')); };
  setClock(0);

  // One self-signed certificate for the stand-in web and the mail sink; the hook trusts exactly it.
  if (!existsSync(file('cert.pem'))) {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', file('key.pem'), '-out', file('cert.pem'), '-days', '30', '-subj', '/CN=keryx-stage'], { stdio: 'ignore' });
  }
  const key = readFileSync(file('key.pem')), cert = readFileSync(file('cert.pem'));
  const certificateSha256 = new X509Certificate(cert).fingerprint256.replaceAll(':', '');

  const hosts = hostsTable();
  const writeHosts = () => writeFileSync(file('hosts.json'), JSON.stringify(hosts));
  writeHosts();

  const world = startWorld({ port: stage.port.world, tlsPort: stage.port.worldTls, key, cert, now });
  const identity = startIdentity({ port: stage.port.identity, clientId: 'keryx-admin', redirectUri: `${stage.web}/admin/v1/auth/callback`, now });
  const mail = startMail({ port: stage.port.mail, key, cert, now });
  const telemetry = startTelemetry({ port: stage.port.telemetry });
  const admin = startAdmin(stage);
  writeFileSync(file('stage.json'), JSON.stringify({ worldPort: stage.port.world, worldTlsPort: stage.port.worldTls, certificateSha256, identityMetadata: identity.metadata }));

  // The database: made new, migrated and seeded by the product's own CLI.
  const connection = `Host=localhost;Database=${stage.database};Username=${process.env.USER}`;
  const psql = (database, sql) => execFileSync('psql', ['-h', 'localhost', '-d', database, '-v', 'ON_ERROR_STOP=1', '-At', '-F', '\t', '-c', sql], { encoding: 'utf8' });
  if (!keepDatabase) {
    psql('postgres', `DROP DATABASE IF EXISTS ${stage.database} WITH (FORCE)`);
    psql('postgres', `CREATE DATABASE ${stage.database}`);
  }
  const shared = {
    ...process.env,
    ConnectionStrings__Keryx: connection,
    Keryx__Api__PublicBaseUrl: `${stage.api}/v1`,
    Keryx__Fetch__UserAgentContactUrl: 'https://keryx.example/about',
    Keryx__Oidc__Authority: 'https://id.keryx.example',
    Keryx__Oidc__ClientId: 'keryx-admin',
    Keryx__Mail__Host: 'localhost',
    Keryx__Mail__Port: String(stage.port.mail),
    Keryx__Mail__From: 'Keryx <alerts@keryx.example>',
    Keryx__AdminApp__Origin: stage.web,
    OTEL_EXPORTER_OTLP_ENDPOINT: `http://localhost:${stage.port.telemetry}`,
    OTEL_EXPORTER_OTLP_PROTOCOL: 'http/protobuf',
    OTEL_METRIC_EXPORT_INTERVAL: '5000',
    OTEL_BSP_SCHEDULE_DELAY: '1000',
    OTEL_BLRP_SCHEDULE_DELAY: '1000',
    DOTNET_ENVIRONMENT: 'Production',
  };
  const cli = (command) => execFileSync('dotnet', [bin('Keryx.Cli'), command], { env: shared, encoding: 'utf8' });
  const setup = keepDatabase ? '' : `${cli('migrate')}${cli('seed')}`;

  // The API and the worker: the product's own builds, with the stage's hook loaded before Main.
  const children = {};
  const start = (name, project, env) => {
    const out = openSync(file(`${name}.log`), 'a');
    const child = spawn('dotnet', [bin(project)], { cwd: path.dirname(bin(project)), env: { ...shared, DOTNET_STARTUP_HOOKS: hook, KERYX_STAGE: stage.folder, ...env }, stdio: ['ignore', out, out] });
    children[name] = child;
    child.on('exit', (code) => { if (children[name] === child) log(`${name} stopped (exit ${code})`); });
  };
  const stop = async (name) => {
    const child = children[name];
    if (!child || child.exitCode !== null) return;
    delete children[name];
    const gone = new Promise((done) => child.once('exit', done));
    child.kill('SIGTERM');
    await Promise.race([gone, sleep(8000).then(() => child.kill('SIGKILL'))]);
  };
  const startApi = async () => {
    start('api', 'Keryx.Api', { ASPNETCORE_URLS: stage.api, ASPNETCORE_FORWARDEDHEADERS_ENABLED: 'true', ASPNETCORE_ENVIRONMENT: 'Production',
      'Logging__LogLevel__Microsoft.AspNetCore': 'Warning' });
    await answers(`${stage.api}/health/ready`);
  };
  const startWorker = () => start('worker', 'Keryx.Worker', { 'Logging__LogLevel__Microsoft.EntityFrameworkCore': 'Warning' });
  for (const name of ['api.log', 'worker.log']) rmSync(file(name), { force: true });
  await startApi();
  startWorker();

  // The control address: what a film's shots.ts asks of the stage.
  const body = async (request) => {
    let text = '';
    for await (const chunk of request) text += chunk;
    return text ? JSON.parse(text) : {};
  };
  const control = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', stage.control);
    const json = (value, status = 200) => { response.writeHead(status, { 'content-type': 'application/json' }); response.end(JSON.stringify(value)); };
    try {
      const [, area, name] = url.pathname.split('/');
      if (area === '') return json(description);
      if (area === 'site' && request.method === 'POST') {
        const site = world.sites[name];
        if (!site) return json({ error: `no site ${name}` }, 404);
        const change = await body(request);
        if (change.mode) site.mode = change.mode;
        if (change.crawlDelay !== undefined) site.crawlDelay = change.crawlDelay;
        if (change.addItem) site.items.unshift(change.addItem);
        if (change.editItem) Object.assign(site.items.find((item) => item.slug === change.editItem.slug) ?? {}, change.editItem);
        if (change.removeItem) site.items = site.items.filter((item) => item.slug !== change.removeItem);
        return json({ host: name, mode: site.mode ?? 'ok', items: site.items.length });
      }
      if (area === 'sites') return json(Object.fromEntries(Object.entries(world.sites).map(([host, site]) => [host, { organization: site.organization, region: site.region, feed: `https://${host}${site.feed}`, mode: site.mode ?? 'ok', items: site.items }])));
      if (area === 'hits') return json(world.hits);
      if (area === 'host' && request.method === 'POST') {
        const change = await body(request);
        if (change.addresses) hosts[name] = change.addresses; else delete hosts[name];
        writeHosts();
        return json(hosts);
      }
      if (area === 'mail') return json(mail.messages);
      if (area === 'telemetry') return json(telemetry.summary());
      if (area === 'clock') {
        if (request.method === 'POST') {
          const change = await body(request);
          setClock(change.now ? (new Date(change.now).getTime() - Date.now()) / 1000 : offset + (change.advanceSeconds ?? 0));
          // The hook re-reads the clock file at most every 250 ms (StageHook.cs). Answer only once every
          // process must have seen the move, so nothing the caller does next is stamped with the old time.
          await new Promise((resolve) => setTimeout(resolve, 400));
        }
        return json({ offsetSeconds: offset, now: now().toISOString() });
      }
      if (area === 'log') return json({ text: existsSync(file(`${name}.log`)) ? readFileSync(file(`${name}.log`), 'utf8') : '' });
      if (area === 'sql' && request.method === 'POST') return json({ rows: psql(stage.database, (await body(request)).sql).split('\n').filter(Boolean).map((row) => row.split('\t')) });
      if (area === 'process' && request.method === 'POST') {
        const { action } = await body(request);
        if (action === 'stop' || action === 'restart') await stop(name);
        if (action === 'start' || action === 'restart') { if (name === 'api') await startApi(); else startWorker(); }
        return json({ name, running: !!children[name] });
      }
      if (area === 'cli' && request.method === 'POST') return json({ output: cli(name) });
      return json({ error: 'unknown' }, 404);
    } catch (error) {
      return json({ error: String(error.message ?? error) }, 500);
    }
  }).listen(stage.port.control, '127.0.0.1');

  const description = { ...stage, identity: identity.issuer, setup, userAgentContact: shared.Keryx__Fetch__UserAgentContactUrl, mailFrom: shared.Keryx__Mail__From };
  const close = async () => {
    await Promise.all(Object.keys(children).map(stop));
    for (const server of [control, admin]) { server.closeAllConnections?.(); server.close(); }
    world.close(); identity.close(); mail.close(); telemetry.close();
  };
  return { ...description, close };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = Number(process.argv[2]);
  if (!Number.isInteger(n) || n < 0 || n > 99) {
    console.error('usage: node tools/video-record/stage/stage.mjs <stage number 0-99> [--keep-database]');
    process.exit(2);
  }
  try {
    const stage = await startStage(n, { keepDatabase: process.argv.includes('--keep-database') });
    const { close, ...description } = stage;
    console.log(`ready ${JSON.stringify(description)}`);
    const end = async () => { await close(); process.exit(0); };
    process.on('SIGINT', end);
    process.on('SIGTERM', end);
  } catch (error) {
    console.error(`stage: ${error.message}`);
    process.exit(1);
  }
}
