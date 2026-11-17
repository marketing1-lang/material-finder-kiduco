'use strict';

/*
 * Kiểm tra link chết trong sources của database. Chỉ báo cáo, luôn exit 0.
 *   node tools/validators/check-links.js
 * Kết quả: database/reports/verification/link-check.json
 */
const fs = require('node:fs');
const path = require('node:path');

const { DATABASE } = require('../lib/workspace-paths.js');

const REPORT = path.join(DATABASE, 'reports', 'verification', 'link-check.json');
const MAX_REDIRECTS = 5;

async function request(url, method, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'material-finder-link-check/1.0' }
    });
    if (response.body) await response.body.cancel().catch(() => {});
    return response;
  } finally {
    clearTimeout(timer);
  }
}

async function checkOne(url, timeoutMs) {
  let current = url;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      let response = await request(current, 'HEAD', timeoutMs);
      if (response.status === 405 || response.status === 403 || response.status === 501) {
        response = await request(current, 'GET', timeoutMs);
      }
      if (response.status >= 300 && response.status < 400 && response.headers.get('location')) {
        current = new URL(response.headers.get('location'), current).toString();
        continue;
      }
      return { url, ok: response.status >= 200 && response.status < 300, status: response.status };
    }
    return { url, ok: false, status: null, error: 'too many redirects' };
  } catch (error) {
    const timedOut = error.name === 'AbortError';
    return { url, ok: false, status: null, error: timedOut ? `timeout after ${timeoutMs} ms` : String(error.cause?.code || error.message) };
  }
}

async function checkLinks(urls, { timeoutMs = 15000, concurrency = 5 } = {}) {
  const results = new Array(urls.length);
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const index = next;
      next += 1;
      results[index] = await checkOne(urls[index], timeoutMs);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return results;
}

function collectDatabaseUrls(databaseRoot = DATABASE) {
  const categories = JSON.parse(fs.readFileSync(path.join(databaseRoot, '_system', 'categories.json'), 'utf8'));
  const owners = new Map();
  for (const category of categories) {
    const file = path.join(databaseRoot, ...category.path.split('/'), 'products.json');
    for (const product of JSON.parse(fs.readFileSync(file, 'utf8'))) {
      for (const source of product.sources || []) {
        if (typeof source.url !== 'string' || !/^https?:\/\//i.test(source.url)) continue;
        if (!owners.has(source.url)) owners.set(source.url, []);
        owners.get(source.url).push(product.id);
      }
    }
  }
  return owners;
}

async function main() {
  const owners = collectDatabaseUrls();
  const urls = [...owners.keys()];
  const results = await checkLinks(urls);
  const broken = results.filter((result) => !result.ok).map((result) => ({ ...result, productIds: owners.get(result.url) }));
  const report = { checkedAt: new Date().toISOString(), total: urls.length, broken: broken.length, brokenLinks: broken };
  fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(`Checked ${urls.length} links: ${urls.length - broken.length} ok, ${broken.length} not reachable. Report: ${path.relative(process.cwd(), REPORT)}`);
}

if (require.main === module) {
  main().catch((error) => console.error(`link check could not run: ${error.message}`)).finally(() => { process.exitCode = 0; });
}

module.exports = { checkLinks, collectDatabaseUrls };
