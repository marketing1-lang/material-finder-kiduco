/*
 * Kho phiếu phản hồi tập trung — Cloudflare Worker (thiết kế docs/superpowers/specs/2026-11-30-feedback-store-design.md).
 *   Đưa lên: npx wrangler deploy --config tools/cloud/wrangler.toml
 * /api/* do Worker xử lý; mọi đường dẫn khác trả file tĩnh dist/web (binding ASSETS).
 * Phần admin chỉ chạy khi chữ ký Cloudflare Access (JWT RS256) hợp lệ: đúng team, đúng AUD, còn hạn,
 * và email thuộc ADMIN_EMAILS hoặc service token thuộc ADMIN_SERVICE_TOKENS. Không tin tiêu đề email trần.
 * Không gói ngoài; chạy được cả trong Node (test: tools/tests/worker.test.js).
 */
const STATUSES = ['new', 'in-progress', 'done', 'wontfix'];
const TEXT_FIELDS = ['lineId', 'productId', 'productName', 'fieldLabel', 'currentValue', 'proposedValue', 'source', 'reporter', 'note', 'appVersion'];
const REQUIRED = ['fieldLabel', 'proposedValue', 'source', 'reporter'];
const MAX_TEXT = 2000, MAX_BODY = 32 * 1024, RATE = 30, PAGE = 50;
const enc = new TextEncoder();

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const newId = () => `fb-${Date.now().toString(36)}-${hex(crypto.getRandomValues(new Uint8Array(4)))}`;
const publicView = (f) => { const { device, ...rest } = f; return rest; };

async function readBody(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) throw Object.assign(new Error('Phiếu quá lớn'), { status: 413 });
  try { return text ? JSON.parse(text) : {}; } catch { throw Object.assign(new Error('Dữ liệu không hợp lệ'), { status: 400 }); }
}
async function bump(kv, key) {
  const n = Number((await kv.get(key)) || 0) + 1;
  await kv.put(key, String(n), { expirationTtl: 3700 });
  return n;
}

/* ---------- Cloudflare Access JWT ---------- */
let certCache = { at: 0, keys: null, team: null };
async function accessKeys(env) {
  if (env.ACCESS_CERTS_JSON) return JSON.parse(env.ACCESS_CERTS_JSON).keys; // test
  if (certCache.keys && certCache.team === env.ACCESS_TEAM_DOMAIN && Date.now() - certCache.at < 3600e3) return certCache.keys;
  const r = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('Không tải được khóa Access');
  certCache = { at: Date.now(), keys: (await r.json()).keys, team: env.ACCESS_TEAM_DOMAIN };
  return certCache.keys;
}
const b64urlBytes = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
async function verifyAccess(request, env) {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || (cookie && cookie[1]);
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let head, payload;
  try { head = JSON.parse(new TextDecoder().decode(b64urlBytes(parts[0]))); payload = JSON.parse(new TextDecoder().decode(b64urlBytes(parts[1]))); } catch { return null; }
  if (head.alg !== 'RS256') return null;
  const jwk = (await accessKeys(env)).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(env.ACCESS_AUD) || !(payload.exp > now) || payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
  const emails = String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  const tokens = String(env.ADMIN_SERVICE_TOKENS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (payload.email && emails.includes(String(payload.email).toLowerCase())) return String(payload.email).toLowerCase();
  if (payload.common_name && tokens.includes(payload.common_name)) return payload.common_name;
  return null;
}

/* ---------- API ---------- */
async function submit(request, env) {
  const deviceRaw = request.headers.get('X-Device') || '';
  if (!/^[A-Za-z0-9-]{16,128}$/.test(deviceRaw)) return json({ error: 'Thiếu mã thiết bị' }, 400);
  const body = await readBody(request);
  const f = {};
  for (const k of TEXT_FIELDS) {
    const v = body[k] === undefined || body[k] === null ? '' : String(body[k]);
    if (v.length > MAX_TEXT) return json({ error: `${k} quá dài (tối đa ${MAX_TEXT} ký tự)` }, 400);
    f[k] = v.trim();
  }
  for (const k of REQUIRED) if (!f[k]) return json({ error: `Thiếu ${k}` }, 400);
  for (const k of ['lineId', 'productId']) if (f[k] && !/^[A-Za-z0-9_.-]{1,120}$/.test(f[k])) return json({ error: `${k} không hợp lệ` }, 400);
  const device = await sha256(deviceRaw);
  const hour = Math.floor(Date.now() / 3600e3);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if ((await bump(env.FEEDBACK, `rl:ip:${ip}:${hour}`)) > RATE || (await bump(env.FEEDBACK, `rl:dev:${device}:${hour}`)) > RATE) return json({ error: 'Gửi quá nhiều phiếu trong một giờ, thử lại sau.' }, 429);
  const now = new Date().toISOString();
  const rec = { id: newId(), createdAt: now, updatedAt: now, ...f, device, status: 'new', statusNote: '', handledBy: '' };
  await env.FEEDBACK.put(`fb:${rec.id}`, JSON.stringify(rec), { metadata: { s: rec.status, l: rec.lineId, c: rec.createdAt, d: device.slice(0, 16) } });
  return json({ id: rec.id, status: rec.status, createdAt: rec.createdAt }, 201);
}
async function listAll(env, filter = () => true) {
  const out = [];
  let cursor;
  do {
    const page = await env.FEEDBACK.list({ prefix: 'fb:', cursor });
    for (const k of page.keys) if (filter(k.metadata || {})) out.push(k);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.sort((a, b) => String((b.metadata || {}).c).localeCompare(String((a.metadata || {}).c)));
}
async function mine(request, env) {
  const deviceRaw = request.headers.get('X-Device') || '';
  if (!/^[A-Za-z0-9-]{16,128}$/.test(deviceRaw)) return json({ items: [] });
  const device = await sha256(deviceRaw);
  const keys = await listAll(env, (m) => m.d === device.slice(0, 16));
  const items = (await Promise.all(keys.slice(0, 200).map((k) => env.FEEDBACK.get(k.name, 'json')))).filter((f) => f && f.device === device).map(publicView);
  return json({ items });
}
async function adminList(url, env) {
  const status = url.searchParams.get('status') || '', line = url.searchParams.get('line') || '';
  const page = Math.max(0, Number(url.searchParams.get('page') || 0));
  const keys = await listAll(env, (m) => (!status || m.s === status) && (!line || m.l === line));
  const items = (await Promise.all(keys.slice(page * PAGE, page * PAGE + PAGE).map((k) => env.FEEDBACK.get(k.name, 'json')))).filter(Boolean).map(publicView);
  return json({ items, total: keys.length, page, pageSize: PAGE });
}
async function adminCounts(env) {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const k of await listAll(env)) { const s = (k.metadata || {}).s; if (s in counts) counts[s] += 1; }
  return json({ counts });
}
async function adminUpdate(request, env, id, who) {
  if (request.headers.get('X-Requested-With') !== 'kiduco') return json({ error: 'Thiếu tiêu đề chống giả mạo' }, 403);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Sai nguồn gốc yêu cầu' }, 403);
  const body = await readBody(request);
  if (!STATUSES.includes(body.status)) return json({ error: 'Trạng thái không hợp lệ' }, 400);
  const note = body.statusNote === undefined ? undefined : String(body.statusNote);
  if (note && note.length > MAX_TEXT) return json({ error: 'Ghi chú quá dài' }, 400);
  const rec = await env.FEEDBACK.get(`fb:${id}`, 'json');
  if (!rec) return json({ error: 'Không tìm thấy phiếu' }, 404);
  Object.assign(rec, { status: body.status, ...(note !== undefined ? { statusNote: note.trim() } : {}), handledBy: who, updatedAt: new Date().toISOString() });
  await env.FEEDBACK.put(`fb:${id}`, JSON.stringify(rec), { metadata: { s: rec.status, l: rec.lineId, c: rec.createdAt, d: rec.device.slice(0, 16) } });
  return json(publicView(rec));
}

async function handleApi(request, env, url) {
  const p = url.pathname, m = request.method;
  if (p === '/api/feedback/ping' && m === 'GET') return json({ ok: true, service: 'feedback', version: 1 });
  if (p === '/api/feedback' && m === 'POST') return submit(request, env);
  if (p === '/api/feedback/mine' && m === 'GET') return mine(request, env);
  if (p.startsWith('/api/admin/')) {
    const who = await verifyAccess(request, env);
    if (!who) return json({ error: 'Không có quyền quản trị' }, 403);
    if (p === '/api/admin/whoami' && m === 'GET') return json({ admin: true, who });
    if (p === '/api/admin/feedback' && m === 'GET') return adminList(url, env);
    if (p === '/api/admin/feedback/counts' && m === 'GET') return adminCounts(env);
    const mm = p.match(/^\/api\/admin\/feedback\/(fb-[a-z0-9-]+)$/);
    if (mm && m === 'PATCH') return adminUpdate(request, env, mm[1], who);
  }
  return json({ error: 'Không có' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try { return await handleApi(request, env, url); } catch (e) { return json({ error: e.status ? e.message : 'Lỗi máy chủ' }, e.status || 500); }
  }
};
export { handleApi, verifyAccess };
