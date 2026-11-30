'use strict';

/*
 * Trình biên tập dữ liệu cục bộ — chỉ chạy trên máy có thư mục dự án:
 *   node tools/editor/serve.js            → mở http://127.0.0.1:4317
 *   node tools/editor/serve.js --port 4400 --root <thư mục dự án>   (test dùng --root bản sao)
 * Chỉ nghe 127.0.0.1. Không gói ngoài. Thiết kế: docs/superpowers/specs/2026-11-30-data-review-editor-design.md.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { saveEntries, catalogPath, ledgerPath, nodeRunner, realGit } = require('./save.js');
const { FINAL_COMMANDS } = require('./lines.js');

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const ROOT = path.resolve(arg('--root', path.join(__dirname, '..', '..')));
const PORT = Number(arg('--port', 4317));
const HERE = __dirname;
const SETTINGS = path.join(ROOT, 'tools', 'editor', '.local.json'); // git bỏ qua; có Client Secret của service token → không bao giờ trả về trình duyệt
const NO_BUILD = process.argv.includes('--no-build'); // test: không dựng lại / không commit
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf' };

const categories = () => read(path.join(ROOT, 'database', '_system', 'categories.json'));
const brands = () => new Map(read(path.join(ROOT, 'database', '_system', 'brands.json')).map((b) => [b.id, b.label]));
const productsOf = (catId) => { const f = catalogPath(ROOT, catId); return fs.existsSync(f) ? read(f) : []; };
const ledgerOf = (catId) => { const f = ledgerPath(ROOT, catId); return fs.existsSync(f) ? read(f) : []; };
const settings = () => ({ by: '', autoBuild: true, autoCommit: true, cloudUrl: '', cfClientId: '', cfClientSecret: '', ...(fs.existsSync(SETTINGS) ? read(SETTINGS) : {}) });
const publicSettings = (s) => { const { cfClientSecret, ...rest } = s; return { ...rest, cfClientSecretSet: !!cfClientSecret }; };

/* ---------- kho phiếu trên Cloudflare (tools/cloud/worker.mjs) qua service token Cloudflare Access ---------- */
async function cloud(p, opts = {}) {
  const s = settings();
  if (!s.cloudUrl || !s.cfClientId || !s.cfClientSecret) throw Object.assign(new Error('Chưa cấu hình kho phiếu Cloudflare (Cài đặt: địa chỉ app, Client ID, Client Secret).'), { status: 400 });
  const r = await fetch(`${s.cloudUrl.replace(/\/+$/, '')}${p}`, { ...opts, headers: { 'Content-Type': 'application/json', 'CF-Access-Client-Id': s.cfClientId, 'CF-Access-Client-Secret': s.cfClientSecret, 'X-Requested-With': 'kiduco', ...(opts.headers || {}) } });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = { error: text.slice(0, 200) }; }
  if (!r.ok) throw Object.assign(new Error(`Kho phiếu trả lỗi ${r.status}: ${data.error || ''}`), { status: 502 });
  return data;
}
/* Ghi chú phát hành (database/_system/release-notes.json): thêm vào mục hôm nay, mới nhất đứng đầu */
function addReleaseNote(text) {
  const f = path.join(ROOT, 'database', '_system', 'release-notes.json');
  const list = fs.existsSync(f) ? read(f) : [];
  const today = nowIso().slice(0, 10);
  if (list[0] && list[0].date === today) list[0].items.push(text); else list.unshift({ date: today, items: [text] });
  fs.writeFileSync(f, `${JSON.stringify(list, null, 2)}\n`);
  return { file: f, list };
}
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function flatten(obj, prefix = '', out = []) {
  if (obj === null || typeof obj !== 'object') { out.push([prefix, obj]); return out; }
  if (Array.isArray(obj)) obj.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out));
  else for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}
/* id trong app → bản ghi database: id trùng (dòng mới) hoặc legacy.id (dòng migrate cũ, vd. "2" → klinger-2) */
function resolveProduct(lineId, productId) {
  const cats = categories().filter((c) => !lineId || c.legacyId === lineId || c.id === lineId);
  for (const c of cats) {
    const list = productsOf(c.id);
    const hit = list.find((r) => r.id === productId) || list.find((r) => r.legacy && String(r.legacy.id) === String(productId));
    if (hit) return { categoryId: c.id, record: hit };
  }
  return null;
}
function boardClaims(catId) {
  const f = path.join(ROOT, 'docs', 'coordination', 'BANG-PHAN-VIEC.md');
  if (!fs.existsSync(f)) return [];
  const c = categories().find((x) => x.id === catId);
  const keys = [catId, c && c.path].filter(Boolean);
  return fs.readFileSync(f, 'utf8').split('\n').filter((l) => /\|\s*đang làm\s*\|/.test(l) && keys.some((k) => l.includes(k)))
    .map((l) => { const cells = l.split('|').map((s) => s.trim()); return { task: cells[1], who: cells[2] }; });
}
const newId = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `c-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${Math.random().toString(36).slice(2, 6)}`; };
const nowIso = () => { const d = new Date(); const off = -d.getTimezoneOffset(); const p = (n) => String(Math.abs(n)).padStart(2, '0'); return new Date(d.getTime() + off * 60000).toISOString().slice(0, 19) + (off >= 0 ? '+' : '-') + p(Math.floor(off / 60)) + ':' + p(off % 60); };

function body(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', (c) => { s += c; if (s.length > 5e6) reject(new Error('quá lớn')); });
    req.on('end', () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { reject(e); } });
  });
}
const json = (res, code, data) => { res.writeHead(code, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };

let saving = false;
async function handle(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const q = Object.fromEntries(url.searchParams);
  try {
    if (url.pathname === '/' || /^\/(editor\.js|editor\.css|labels\.vi\.json)$/.test(url.pathname)) {
      const f = path.join(HERE, url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)], 'Cache-Control': 'no-store' });
      return fs.createReadStream(f).pipe(res);
    }
    if (url.pathname === '/api/categories') {
      return json(res, 200, categories().map((c) => { const p = productsOf(c.id); return { id: c.id, legacyId: c.legacyId, label: c.label, path: c.path, count: p.length, reviewed: p.filter((r) => r.status === 'reviewed').length, edits: ledgerOf(c.id).length }; }).filter((c) => c.count));
    }
    if (url.pathname === '/api/products') {
      const b = brands();
      let list = productsOf(q.category).map((r) => ({ id: r.id, name: r.name, brand: b.get(r.brandId) || r.brandId, status: r.status, review: r.review || null, model: r.model || (r.specifications && (r.specifications.model_range || r.specifications.model)) || '' }));
      if (q.q) list = list.filter((r) => norm(`${r.id} ${r.name} ${r.brand} ${r.model}`).includes(norm(q.q)));
      if (q.status) list = list.filter((r) => r.status === q.status);
      const edited = new Set(ledgerOf(q.category).map((e) => e.productId));
      return json(res, 200, list.slice(0, 500).map((r) => ({ ...r, edited: edited.has(r.id) })));
    }
    if (url.pathname === '/api/product') {
      const record = productsOf(q.category).find((r) => r.id === q.id);
      if (!record) return json(res, 404, { error: 'Không tìm thấy sản phẩm' });
      return json(res, 200, { categoryId: q.category, record, history: ledgerOf(q.category).filter((e) => e.productId === q.id), claims: boardClaims(q.category) });
    }
    if (url.pathname === '/api/source') {
      const f = path.resolve(ROOT, q.doc || '');
      const base = path.join(ROOT, 'database', 'sources') + path.sep;
      if (!f.startsWith(base) || !/\.pdf$/i.test(f) || !fs.existsSync(f)) return json(res, 403, { error: 'Chỉ mở được PDF trong database/sources/' });
      res.writeHead(200, { 'Content-Type': MIME['.pdf'] });
      return fs.createReadStream(f).pipe(res);
    }
    if (url.pathname === '/api/settings') {
      if (req.method === 'POST') {
        const incoming = await body(req);
        if (!incoming.cfClientSecret) delete incoming.cfClientSecret; // ô để trống = giữ secret cũ
        delete incoming.cfClientSecretSet;
        const s = { ...settings(), ...incoming };
        fs.mkdirSync(path.dirname(SETTINGS), { recursive: true });
        fs.writeFileSync(SETTINGS, JSON.stringify(s, null, 2));
        return json(res, 200, publicSettings(s));
      }
      return json(res, 200, publicSettings(settings()));
    }
    if (url.pathname === '/api/cloud/feedback' && req.method === 'GET') {
      const lists = await Promise.all(['new', 'in-progress'].map((st) => cloud(`/api/admin/feedback?status=${st}`)));
      return json(res, 200, { proposals: lists.flatMap((l) => l.items || []).map((p) => ({ ...p, cloudId: p.id })) });
    }
    if (url.pathname === '/api/cloud/feedback/status' && req.method === 'POST') {
      const { id, status, statusNote } = await body(req);
      if (!/^fb-[a-z0-9-]+$/.test(id || '')) return json(res, 400, { error: 'Mã phiếu không hợp lệ' });
      return json(res, 200, await cloud(`/api/admin/feedback/${id}`, { method: 'PATCH', body: JSON.stringify({ status, statusNote }) }));
    }
    if (url.pathname === '/api/release-notes' && req.method === 'POST') {
      if (saving) return json(res, 409, { error: 'Đang lưu một thay đổi khác, chờ xong.' });
      const { text } = await body(req);
      const t = String(text || '').trim();
      if (!t || t.length > 600) return json(res, 400, { error: 'Ghi chú phát hành 1–600 ký tự.' });
      const s = settings();
      saving = true;
      try {
        const dirtyBefore = new Set(!NO_BUILD && s.autoCommit ? realGit(ROOT).status() : []);
        addReleaseNote(t);
        const steps = [];
        if (!NO_BUILD && s.autoBuild) for (const args of FINAL_COMMANDS) { const r = nodeRunner(ROOT)(args); steps.push({ name: args.join(' '), ok: r.ok }); if (!r.ok) return json(res, 500, { error: `Dựng lỗi: ${r.output}`, steps }); }
        if (!NO_BUILD && s.autoCommit) { const files = realGit(ROOT).status().filter((f) => !dirtyBefore.has(f)); if (files.length) realGit(ROOT).commit(files, `[chu-du-an] Ghi chú phát hành: ${t.slice(0, 60)}`); }
        return json(res, 200, { ok: true, steps });
      } finally { saving = false; }
    }
    if (url.pathname === '/api/proposals/resolve' && req.method === 'POST') {
      const { proposals = [] } = await body(req);
      return json(res, 200, proposals.map((p) => {
        const hit = resolveProduct(p.lineId, p.productId);
        if (!hit) return { proposal: p, found: false };
        const cur = String(p.currentValue ?? '').trim();
        const suggestions = cur ? flatten(hit.record).filter(([, v]) => v !== null && typeof v !== 'object' && String(v).trim() === cur).map(([k]) => k).slice(0, 8) : [];
        return { proposal: p, found: true, categoryId: hit.categoryId, productId: hit.record.id, name: hit.record.name, suggestions };
      }));
    }
    if (url.pathname === '/api/proposals/reject' && req.method === 'POST') {
      const { proposal, reason } = await body(req);
      const f = path.join(ROOT, 'database', 'corrections', '_rejected.json');
      const list = fs.existsSync(f) ? read(f) : [];
      list.push({ proposal, reason, by: settings().by, at: nowIso() });
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, `${JSON.stringify(list, null, 2)}\n`);
      return json(res, 200, { ok: true });
    }
    if (url.pathname === '/api/save' && req.method === 'POST') {
      if (saving) return json(res, 409, { error: 'Đang lưu một thay đổi khác, chờ xong.' });
      const { categoryId, entries = [] } = await body(req);
      const s = settings();
      if (!s.by) return json(res, 400, { error: 'Nhập tên người sửa trong Cài đặt trước khi lưu.' });
      const full = entries.map((e) => ({ id: newId(), at: nowIso(), by: s.by, ...e }));
      saving = true;
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
      try {
        const r = await saveEntries({ root: ROOT, categoryId, entries: full, build: s.autoBuild && !NO_BUILD, commit: s.autoCommit && !NO_BUILD, onStep: (st) => res.write(JSON.stringify({ step: st }) + '\n') });
        res.end(JSON.stringify({ result: r }) + '\n');
      } finally { saving = false; }
      return undefined;
    }
    json(res, 404, { error: 'Không có' });
  } catch (e) {
    if (!res.headersSent) json(res, e.status || 500, { error: String(e.message || e) }); else res.end(JSON.stringify({ result: { ok: false, error: String(e.message || e) } }) + '\n');
  }
}

if (require.main === module) {
  http.createServer(handle).listen(PORT, '127.0.0.1', () => console.log(`Trình biên tập dữ liệu: http://127.0.0.1:${PORT}  (dữ liệu: ${ROOT}) — Ctrl+C để dừng`));
}
module.exports = { handle, resolveProduct, flatten };
