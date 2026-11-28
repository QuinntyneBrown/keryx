// The telemetry collector of a recording stage (tools/video-record/README.md): it receives what
// the API and the worker export over OTLP (HTTP, protobuf) and keeps it in memory, so a film can
// show the spans, metrics and log lines that were really sent. It reads the wire format itself;
// the field numbers are those of opentelemetry-proto.
import { createServer } from 'node:http';

/** The fields of one protobuf message: [{ number, wire, value }], a length-delimited value as a Buffer. */
function fields(buffer) {
  const out = [];
  let at = 0;
  const varint = () => {
    let value = 0n, shift = 0n;
    for (;;) {
      const byte = buffer[at++];
      value |= BigInt(byte & 0x7f) << shift;
      if (!(byte & 0x80)) return value;
      shift += 7n;
    }
  };
  while (at < buffer.length) {
    const tag = Number(varint());
    const number = tag >> 3, wire = tag & 7;
    if (wire === 0) out.push({ number, wire, value: varint() });
    else if (wire === 1) { out.push({ number, wire, value: buffer.subarray(at, at + 8) }); at += 8; }
    else if (wire === 2) { const length = Number(varint()); out.push({ number, wire, value: buffer.subarray(at, at + length) }); at += length; }
    else if (wire === 5) { out.push({ number, wire, value: buffer.subarray(at, at + 4) }); at += 4; }
    else throw new Error(`unknown wire type ${wire}`);
  }
  return out;
}
const all = (message, number) => fields(message).filter((field) => field.number === number).map((field) => field.value);
const one = (message, number) => all(message, number)[0];
const text = (message, number) => one(message, number)?.toString('utf8') ?? '';
const hex = (message, number) => one(message, number)?.toString('hex') ?? '';
const nanos = (message, number) => { const value = one(message, number); return value ? value.readBigUInt64LE() : 0n; };

function anyValue(message) {
  const [field] = fields(message);
  if (!field) return null;
  if (field.number === 1) return field.value.toString('utf8');
  if (field.number === 2) return field.value !== 0n;
  if (field.number === 3) return Number(BigInt.asIntN(64, field.value));
  if (field.number === 4) return field.value.readDoubleLE();
  return '(complex)';
}
const attributes = (message, number) => Object.fromEntries(all(message, number).map((pair) => [text(pair, 1), anyValue(one(pair, 2) ?? Buffer.alloc(0))]));
const service = (resource) => (resource ? attributes(resource, 1)['service.name'] ?? '' : '');

const KINDS = ['unspecified', 'internal', 'server', 'client', 'producer', 'consumer'];

export function startTelemetry({ port }) {
  const spans = [], logs = [];
  const metrics = new Map(); // service + name -> the latest export of the instrument
  const read = {
    '/v1/traces': (request) => {
      for (const resourceSpans of all(request, 1)) {
        const from = service(one(resourceSpans, 1));
        for (const scopeSpans of all(resourceSpans, 2)) {
          const scope = text(one(scopeSpans, 1) ?? Buffer.alloc(0), 1);
          for (const span of all(scopeSpans, 2)) {
            const start = nanos(span, 7), end = nanos(span, 8);
            spans.push({ service: from, scope, name: text(span, 5), kind: KINDS[Number(one(span, 6) ?? 0n)] ?? 'unspecified', traceId: hex(span, 1), spanId: hex(span, 2), parentSpanId: hex(span, 4),
              startedAt: new Date(Number(start / 1_000_000n)).toISOString(), durationMs: Number(end - start) / 1e6, attributes: attributes(span, 9) });
          }
        }
      }
    },
    '/v1/metrics': (request) => {
      for (const resourceMetrics of all(request, 1)) {
        const from = service(one(resourceMetrics, 1));
        for (const scopeMetrics of all(resourceMetrics, 2)) {
          const scope = text(one(scopeMetrics, 1) ?? Buffer.alloc(0), 1);
          for (const metric of all(scopeMetrics, 2)) {
            const name = text(metric, 1);
            const sum = one(metric, 7), gauge = one(metric, 5), histogram = one(metric, 9);
            const points = histogram
              ? all(histogram, 1).map((point) => ({ attributes: attributes(point, 9), count: Number(nanos(point, 4)), sum: one(point, 5)?.readDoubleLE() ?? 0 }))
              : all(sum ?? gauge ?? Buffer.alloc(0), 1).map((point) => ({ attributes: attributes(point, 7), value: one(point, 4)?.readDoubleLE() ?? Number(one(point, 6)?.readBigInt64LE() ?? 0n) }));
            metrics.set(`${from} ${name}`, { service: from, scope, name, unit: text(metric, 3), kind: histogram ? 'histogram' : sum ? 'sum' : 'gauge', points });
          }
        }
      }
    },
    '/v1/logs': (request) => {
      for (const resourceLogs of all(request, 1)) {
        const from = service(one(resourceLogs, 1));
        for (const scopeLogs of all(resourceLogs, 2)) {
          const scope = text(one(scopeLogs, 1) ?? Buffer.alloc(0), 1);
          for (const record of all(scopeLogs, 2)) {
            logs.push({ service: from, scope, severity: text(record, 3), body: anyValue(one(record, 5) ?? Buffer.alloc(0)), attributes: attributes(record, 6), traceId: hex(record, 9) });
            if (logs.length > 2000) logs.shift();
          }
        }
      }
    },
  };
  const server = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const handler = read[new URL(request.url ?? '/', 'http://localhost').pathname];
    if (request.method !== 'POST' || !handler) { response.writeHead(404).end(); return; }
    try {
      handler(Buffer.concat(chunks));
      response.writeHead(200, { 'content-type': 'application/x-protobuf' }).end();
    } catch {
      response.writeHead(400).end();
    }
  }).listen(port, '127.0.0.1');
  return { summary: () => ({ spans, metrics: [...metrics.values()], logs }), close: () => { server.closeAllConnections?.(); server.close(); } };
}
