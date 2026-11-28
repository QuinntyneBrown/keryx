// The mail sink of a recording stage (tools/video-record/README.md): a small SMTP server on this
// machine that accepts what the worker's real mail sender delivers, over STARTTLS as the sender
// requires, and keeps each message in memory so a film can show it. Nothing is relayed anywhere.
import { createServer } from 'node:net';
import { createSecureContext, TLSSocket } from 'node:tls';

const decodeWords = (value) => value.replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_, charset, kind, text) =>
  kind.toLowerCase() === 'b'
    ? Buffer.from(text, 'base64').toString('utf8')
    : Buffer.from(text.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, (__, hex) => String.fromCharCode(parseInt(hex, 16))), 'latin1').toString('utf8'));

function decodeBody(body, encoding) {
  if (/base64/i.test(encoding)) return Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
  if (/quoted-printable/i.test(encoding)) {
    return Buffer.from(body.replace(/=\r?\n/g, '').replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16))), 'latin1').toString('utf8');
  }
  return body;
}

/** Headers and decoded parts of one MIME entity (a message, or a part of a multipart one). */
function parseEntity(raw) {
  const split = raw.search(/\r?\n\r?\n/);
  const head = (split < 0 ? raw : raw.slice(0, split)).replace(/\r?\n[ \t]+/g, ' ');
  const body = split < 0 ? '' : raw.slice(split).replace(/^\r?\n\r?\n/, '');
  const headers = Object.fromEntries(head.split(/\r?\n/).filter(Boolean).map((line) => {
    const at = line.indexOf(':');
    return [line.slice(0, at).trim().toLowerCase(), decodeWords(line.slice(at + 1).trim())];
  }));
  const type = headers['content-type'] ?? 'text/plain';
  const boundary = /boundary="?([^";]+)"?/i.exec(type)?.[1];
  if (boundary) {
    const parts = body.split(`--${boundary}`).slice(1, -1).map((part) => parseEntity(part.replace(/^\r?\n/, '')));
    return { headers, parts: parts.flatMap((part) => part.parts) };
  }
  return { headers, parts: [{ type: type.split(';')[0].trim().toLowerCase(), text: decodeBody(body, headers['content-transfer-encoding'] ?? '').replace(/\r\n/g, '\n').trim() }] };
}

export function startMail({ port, key, cert, now }) {
  const messages = [];
  const secure = createSecureContext({ key, cert });
  const server = createServer((plain) => {
    let socket = plain, buffer = '', data = null, envelope = { from: '', to: [] };
    const say = (line) => socket.write(`${line}\r\n`);
    const onData = (chunk) => {
      buffer += chunk.toString('latin1');
      for (;;) {
        if (data !== null) {
          const end = buffer.indexOf('\r\n.\r\n');
          if (end < 0) return;
          const raw = (data + buffer.slice(0, end)).replace(/\r\n\.\./g, '\r\n.');
          buffer = buffer.slice(end + 5);
          data = null;
          const entity = parseEntity(Buffer.from(raw, 'latin1').toString('utf8'));
          messages.push({
            at: now().toISOString(), from: entity.headers.from ?? envelope.from, to: entity.headers.to ?? envelope.to.join(', '), subject: entity.headers.subject ?? '',
            text: entity.parts.find((part) => part.type === 'text/plain')?.text ?? '', html: entity.parts.find((part) => part.type === 'text/html')?.text ?? '',
          });
          envelope = { from: '', to: [] };
          say('250 2.0.0 Kept on the stage');
          continue;
        }
        const eol = buffer.indexOf('\r\n');
        if (eol < 0) return;
        const line = buffer.slice(0, eol);
        buffer = buffer.slice(eol + 2);
        const verb = line.split(/[ :]/)[0].toUpperCase();
        if (verb === 'EHLO' || verb === 'HELO') {
          socket.write(`250-stage.keryx.example\r\n${socket instanceof TLSSocket ? '' : '250-STARTTLS\r\n'}250 8BITMIME\r\n`);
        } else if (verb === 'STARTTLS') {
          say('220 2.0.0 Ready to start TLS');
          plain.removeAllListeners('data');
          socket = new TLSSocket(plain, { isServer: true, secureContext: secure });
          socket.on('data', onData);
          socket.on('error', () => {});
        } else if (verb === 'MAIL') {
          envelope.from = /<([^>]*)>/.exec(line)?.[1] ?? '';
          say('250 2.1.0 OK');
        } else if (verb === 'RCPT') {
          envelope.to.push(/<([^>]*)>/.exec(line)?.[1] ?? '');
          say('250 2.1.5 OK');
        } else if (verb === 'DATA') {
          data = '';
          say('354 End data with <CR><LF>.<CR><LF>');
        } else if (verb === 'QUIT') {
          say('221 2.0.0 Bye');
          socket.end();
        } else if (verb === 'RSET' || verb === 'NOOP') {
          say('250 2.0.0 OK');
        } else {
          say('502 5.5.1 Not implemented on the stage');
        }
      }
    };
    plain.on('data', onData);
    plain.on('error', () => {});
    say('220 stage.keryx.example ESMTP');
  }).listen(port, '127.0.0.1');
  return { messages, close: () => server.close() };
}
