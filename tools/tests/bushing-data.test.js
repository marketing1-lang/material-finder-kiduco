'use strict';

/* Bạc lót tự bôi trơn: catalog database và dữ liệu app (thiết kế docs/superpowers/specs/2026-11-30-bushing-design.md). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..');
const products = JSON.parse(fs.readFileSync(path.join(root, 'database', 'catalogs', 'industrial', 'bushing', 'products.json'), 'utf8'));
const { buildBushingData } = require(path.join(root, 'tools', 'build-bushing-data.js'));
const byId = new Map(products.map((p) => [p.id, p]));

test('bushing catalog: 85 families from 6 sources, all needs-review with sources', () => {
  const count = {};
  for (const p of products) count[p.brandId] = (count[p.brandId] || 0) + 1;
  assert.deepEqual(count, { kiduco: 26, oiles: 14, skf: 16, ggb: 8, schaeffler: 6, igus: 15 });
  for (const p of products) {
    assert.ok(p.sources.length > 0, p.id);
    assert.notEqual(p.status, 'reviewed', p.id);
  }
});

test('operating limits stay per lubrication condition (never merged)', () => {
  const spb = byId.get('oiles-spb').specifications.operating_limits;
  assert.equal(spb.length, 2);
  const dry = spb.find((c) => c.lub_class === 'dry');
  const lub = spb.find((c) => c.lub_class === 'lubricated');
  assert.deepEqual([dry.p_max_mpa, dry.v_max_m_s, dry.pv_max], [29, 0.5, 1.65]);
  assert.deepEqual([lub.p_max_mpa, lub.v_max_m_s, lub.pv_max], [29, 1, 3.25]);
  for (const p of products) for (const c of p.specifications.operating_limits || []) {
    // Giới hạn theo cấp vật liệu (GGB-DB, CNP-JDB): nguồn không ghi điều kiện bôi trơn nên không gán khô / bôi trơn.
    const byGrade = p.id === 'ggb-db' || /^CNP-JDB-/.test(c.lubrication);
    assert.ok(['dry', 'lubricated'].includes(c.lub_class) || (byGrade && c.lub_class === null), `${p.id}: ${c.lubrication}`);
    assert.ok(c.source && c.source.title, `${p.id}: limit without source`);
  }
});

test('size index: KIDUCO discrepancies kept, inch rows converted and flagged', () => {
  assert.ok(byId.get('kiduco-cnp-jdb').specifications.kiduco_discrepancies.length > 0);
  const inchRows = products.flatMap((p) => p.specifications.size_index.filter((r) => /inch/.test(r[5] || '')));
  assert.ok(inchRows.length > 0);
  const du = byId.get('ggb-du').specifications.size_index.find((r) => r[3] === '4040DU');
  assert.deepEqual(du.slice(0, 3), [40, 44, 40]);
});

test('app data mirrors catalog and same-size search spans brands', () => {
  const { data } = buildBushingData({ write: false });
  assert.equal(data.products.length, products.length);
  const hit = data.products.filter((p) => p.f.sizes.some((r) => r[0] === 40 && r[1] === 50 && r[2] === 40));
  assert.ok(new Set(hit.map((p) => p.brand)).size >= 3, hit.map((p) => p.id).join(','));
});

test('shaft surface requirements come from the maker catalogue, with the page', () => {
  const s = (id) => byId.get(id).specifications;
  assert.deepEqual([s('skf-ptfe-straight').shaft_roughness_ra_um, s('skf-ptfe-straight').shaft_hardness_hb, s('skf-ptfe-straight').fit.shaft], ['0 – 0.4', '300 – 600', 'f7 – h8']);
  assert.equal(s('skf-ptfe-washer').fit, null); // vòng đệm không có dung sai trục / lỗ
  assert.equal(s('igus-j-straight').shaft_roughness_ra_um, '0.1 – 0.3 (trục mài)');
  assert.equal(s('oiles-spb').shaft_roughness_ra_um, '1.6');
  assert.match(s('oiles-spbl').fit.shaft, /b9 \(tải cao và dưới nước\)/);
  assert.equal(s('oiles-sgb').fit.shaft, undefined); // bản vẽ chỉ ghi lỗ lắp H7
  assert.equal(s('oiles-swp').fit, null); // tấm: không có trục
  assert.match(s('ina-elgotex').shaft_hardness_hrc, /55/);
  assert.equal(s('ina-elgotex-wa').shaft_roughness_rz_um, undefined); // hãng không nêu riêng cho WA
  for (const p of products) if (p.specifications.shaft_surface_source) assert.ok(p.sources.some((x) => x.page === p.specifications.shaft_surface_source.page), p.id);
  const view = buildBushingData({ write: false }).data.products.find((p) => p.id === 'skf-ptfe-straight');
  assert.match(JSON.stringify(view), /Độ cứng trục \(HB\)","300 – 600"/);
});
