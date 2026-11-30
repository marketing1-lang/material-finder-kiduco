'use strict';

/*
 * Chạy Worker kho phiếu (tools/cloud/worker.mjs) trên máy, không cần Cloudflare — dùng cho test giao diện và thử tại chỗ:
 *   node tools/cloud/local-server.js [--port 8787]       → http://127.0.0.1:8787 (app dist/web + /api/*)
 * Kho KV trong bộ nhớ (mất khi tắt). Admin: chữ ký Access tạo bằng khóa RSA sinh lúc chạy; createLocalServer() trả hàm
 * adminToken(email) để test gắn tiêu đề Cf-Access-Jwt-Assertion.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

function memoryKV() {
  const m = new Map();
  return {
    m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === 'json' ? JSON.parse(e.v) : e.v; },
    async put(k, v, opts = {}) { m.set(k, { v: String(v), meta: opts.metadata ?? null }); },
    async delete(k) { m.delete(k); },
    async list({ prefix = '' } = {}) { return { keys: [...m.entries()].filter(([k]) => k.startsWith(prefix)).map(([name, e]) => ({ name, metadata: e.meta })), list_complete: true }; }
  };
}

async function createLocalServer({ port = 0, webDir = path.join(ROOT, 'dist', 'web'), adminEmails = 'owner@kiduco.local', serviceTokens = 'svc-local.access' } = {}) {
  const worker = (await import(pathToFileURL(path.join(__dirname, 'worker.mjs')).href)).default;
  const kp = await webcrypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = await webcrypto.subtle.exportKey('jwk', kp.publicKey);
  const TEAM = 'local.cloudflareaccess.com', AUD = 'local-aud';
  const ASSETS = {
    async fetch(request) {
      const rel = decodeURIComponent(new URL(request.url).pathname).replace(/^\/+/, '') || 'index.html';
      const file = path.join(webDir, rel);
      if (!file.startsWith(webDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return new Response('Không có', { status: 404 });
      return new Response(fs.readFileSync(file), { headers: { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
    }
  };
  const env = { FEEDBACK: memoryKV(), ASSETS, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, ADMIN_EMAILS: adminEmails, ADMIN_SERVICE_TOKENS: serviceTokens, ACCESS_CERTS_JSON: JSON.stringify({ keys: [{ ...jwk, kid: 'local', alg: 'RS256' }] }) };
  async function adminToken(claim = { email: adminEmails.split(',')[0] }) {
    const now = Math.floor(Date.now() / 1000);
    const head = b64url(JSON.stringify({ alg: 'RS256', kid: 'local', typ: 'JWT' }));
    const body = b64url(JSON.stringify({ aud: [AUD], iss: `https://${TEAM}`, iat: now, exp: now + 3600, ...claim }));
    const sig = await webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, Buffer.from(`${head}.${body}`));
    return `${head}.${body}.${b64url(sig)}`;
  }
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : v]));
    headers['cf-connecting-ip'] = req.socket.remoteAddress || '127.0.0.1';
    const request = new Request(`http://127.0.0.1:${server.address().port}${req.url}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const r = await worker.fetch(request, env);
    res.writeHead(r.status, Object.fromEntries(r.headers.entries()));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return { server, port: server.address().port, env, adminToken, close: () => new Promise((r) => server.close(r)) };
}

if (require.main === module) {
  const port = Number(process.argv.includes('--port') ? process.argv[process.argv.indexOf('--port') + 1] : 8787);
  createLocalServer({ port }).then(async ({ port: p, adminToken }) => {
    console.log(`App + kho phiếu (bộ nhớ) tại http://127.0.0.1:${p}`);
    console.log(`Thử quyền admin: gắn tiêu đề Cf-Access-Jwt-Assertion: ${await adminToken()}`);
  });
}
module.exports = { createLocalServer, memoryKV };
