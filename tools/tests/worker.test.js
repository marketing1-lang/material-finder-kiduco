'use strict';

/* Kho phiếu phản hồi (tools/cloud/worker.mjs) — chạy handler trong Node với kho KV giả và khóa RSA tạo trong test. */
const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { webcrypto } = require('node:crypto');

const load = () => import(require('node:url').pathToFileURL(path.join(__dirname, '..', 'cloud', 'worker.mjs')).href);

function memoryKV() {
  const m = new Map();
  return {
    m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === 'json' ? JSON.parse(e.v) : e.v; },
    async put(k, v, opts = {}) { m.set(k, { v: String(v), meta: opts.metadata ?? null }); },
    async delete(k) { m.delete(k); },
    async list({ prefix = '', cursor } = {}) { return { keys: [...m.entries()].filter(([k]) => k.startsWith(prefix)).map(([name, e]) => ({ name, metadata: e.meta })), list_complete: true, cursor: undefined }; }
  };
}
const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
async function keyPair() {
  const kp = await webcrypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = await webcrypto.subtle.exportKey('jwk', kp.publicKey);
  return { kp, jwks: { keys: [{ ...jwk, kid: 'k1', alg: 'RS256' }] } };
}
async function jwt(kp, payload) {
  const head = b64url(JSON.stringify({ alg: 'RS256', kid: 'k1', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const sig = await webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, Buffer.from(`${head}.${body}`));
  return `${head}.${body}.${b64url(sig)}`;
}
const TEAM = 'kiduco.cloudflareaccess.com', AUD = 'aud-123';
async function setup() {
  const { kp, jwks } = await keyPair();
  const env = { FEEDBACK: memoryKV(), ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, ADMIN_EMAILS: 'Owner@kiduco.com.vn', ADMIN_SERVICE_TOKENS: 'svc-1.access', ACCESS_CERTS_JSON: JSON.stringify(jwks), ASSETS: { fetch: async () => new Response('static', { status: 200 }) } };
  const worker = (await load()).default;
  const call = (method, p, { body, headers = {} } = {}) => worker.fetch(new Request(`https://app.example${p}`, { method, headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4', ...headers }, body: body ? JSON.stringify(body) : undefined }), env);
  const now = Math.floor(Date.now() / 1000);
  const token = (extra) => jwt(kp, { aud: [AUD], iss: `https://${TEAM}`, exp: now + 600, iat: now, ...extra });
  return { env, call, token, kp };
}
const fb = (o = {}) => ({ lineId: 'gear_motor', productId: 'nara-samyang-ns-max', productName: 'MAX Geared Motor', fieldLabel: 'Loại', currentValue: 'a', proposedValue: 'b', source: 'catalogue tr.2', reporter: 'Kỹ sư A', note: '', appVersion: '2026-11-30 · abc', ...o });

test('non-API paths are served from static assets', async () => {
  const { call } = await setup();
  assert.equal(await (await call('GET', '/index.html')).text(), 'static');
});

test('ping, submit and "mine" by device; device id is stored hashed', async () => {
  const { call, env } = await setup();
  assert.equal((await (await call('GET', '/api/feedback/ping')).json()).ok, true);
  const r = await call('POST', '/api/feedback', { body: fb(), headers: { 'X-Device': 'dev-aaaaaaaaaaaaaaaa' } });
  assert.equal(r.status, 201);
  const { id, status } = await r.json();
  assert.match(id, /^fb-/); assert.equal(status, 'new');
  await call('POST', '/api/feedback', { body: fb({ proposedValue: 'c' }), headers: { 'X-Device': 'dev-bbbbbbbbbbbbbbbb' } });
  const mine = await (await call('GET', '/api/feedback/mine', { headers: { 'X-Device': 'dev-aaaaaaaaaaaaaaaa' } })).json();
  assert.deepEqual(mine.items.map((x) => x.proposedValue), ['b']);
  const stored = JSON.stringify([...env.FEEDBACK.m.values()].map((e) => e.v));
  assert.ok(!stored.includes('dev-aaaaaaaaaaaaaaaa'), 'raw device id never stored');
});

test('submit validation: required fields, length limits, id pattern, device header', async () => {
  const { call } = await setup();
  const dev = { 'X-Device': 'dev-cccccccccccccccc' };
  assert.equal((await call('POST', '/api/feedback', { body: fb({ source: '' }), headers: dev })).status, 400);
  assert.equal((await call('POST', '/api/feedback', { body: fb({ note: 'x'.repeat(2001) }), headers: dev })).status, 400);
  assert.equal((await call('POST', '/api/feedback', { body: fb({ productId: '<script>' }), headers: dev })).status, 400);
  assert.equal((await call('POST', '/api/feedback', { body: fb() })).status, 400, 'missing device id');
});

test('rate limit: 31st submission within the hour from one device is refused', async () => {
  const { call } = await setup();
  const dev = { 'X-Device': 'dev-dddddddddddddddd' };
  for (let i = 0; i < 30; i += 1) assert.equal((await call('POST', '/api/feedback', { body: fb({ proposedValue: String(i) }), headers: dev })).status, 201);
  assert.equal((await call('POST', '/api/feedback', { body: fb(), headers: dev })).status, 429);
});

test('admin API refuses: no token, forged signature, wrong audience, expired, unknown email; plain email header is not trusted', async () => {
  const { call, token } = await setup();
  const { kp: other } = await keyPair();
  const now = Math.floor(Date.now() / 1000);
  assert.equal((await call('GET', '/api/admin/whoami')).status, 403);
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Authenticated-User-Email': 'owner@kiduco.com.vn' } })).status, 403);
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Jwt-Assertion': await jwt(other.kp ? other.kp : other, { aud: [AUD], iss: `https://${TEAM}`, exp: now + 600, email: 'owner@kiduco.com.vn' }) } })).status, 403);
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Jwt-Assertion': await token({ aud: ['other'], email: 'owner@kiduco.com.vn' }) } })).status, 403);
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Jwt-Assertion': await token({ exp: now - 10, email: 'owner@kiduco.com.vn' }) } })).status, 403);
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Jwt-Assertion': await token({ email: 'someone@kiduco.com.vn' }) } })).status, 403);
});

test('admin: valid owner token (case-insensitive email) or service token → list, counts, update status; user sees status', async () => {
  const { call, token } = await setup();
  const dev = { 'X-Device': 'dev-eeeeeeeeeeeeeeee' };
  const { id } = await (await call('POST', '/api/feedback', { body: fb(), headers: dev })).json();
  const admin = { 'Cf-Access-Jwt-Assertion': await token({ email: 'owner@kiduco.com.vn' }) };
  assert.deepEqual(await (await call('GET', '/api/admin/whoami', { headers: admin })).json(), { admin: true, who: 'owner@kiduco.com.vn' });
  const list = await (await call('GET', '/api/admin/feedback?status=new', { headers: admin })).json();
  assert.equal(list.items.length, 1); assert.equal(list.items[0].id, id); assert.equal(list.items[0].device, undefined, 'device hash not exposed');
  assert.deepEqual((await (await call('GET', '/api/admin/feedback/counts', { headers: admin })).json()).counts, { new: 1, 'in-progress': 0, done: 0, wontfix: 0 });
  const noCsrf = await call('PATCH', `/api/admin/feedback/${id}`, { body: { status: 'done' }, headers: admin });
  assert.equal(noCsrf.status, 403, 'state change requires X-Requested-With');
  const svc = { 'Cf-Access-Jwt-Assertion': await token({ common_name: 'svc-1.access' }), 'X-Requested-With': 'kiduco' };
  const up = await call('PATCH', `/api/admin/feedback/${id}`, { body: { status: 'done', statusNote: 'Đã sửa theo sổ sửa c-1' }, headers: svc });
  assert.equal(up.status, 200);
  assert.equal((await up.json()).handledBy, 'svc-1.access');
  assert.equal((await call('PATCH', `/api/admin/feedback/${id}`, { body: { status: 'bogus' }, headers: svc })).status, 400);
  const mine = await (await call('GET', '/api/feedback/mine', { headers: dev })).json();
  assert.deepEqual([mine.items[0].status, mine.items[0].statusNote], ['done', 'Đã sửa theo sổ sửa c-1']);
});

test('admin API disabled (403) when Access is not configured', async () => {
  const { call, env, token } = await setup();
  delete env.ACCESS_AUD;
  assert.equal((await call('GET', '/api/admin/whoami', { headers: { 'Cf-Access-Jwt-Assertion': await token({ email: 'owner@kiduco.com.vn' }) } })).status, 403);
});
