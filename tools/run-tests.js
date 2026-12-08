'use strict';

/*
 * Chạy toàn bộ kiểm tra của dự án, lần lượt từng bài (các bài giao diện dùng Chrome, chạy song song sẽ tranh cổng).
 *   node tools/run-tests.js           # validator + tools/tests + mọi tools/test-*.js
 *   node tools/run-tests.js --nhanh   # bỏ các bài giao diện chạy Chrome (*-ui.js, test-spiral-images.js)
 *   node tools/run-tests.js cardan    # chỉ các tools/test-*.js có chữ "cardan" (validator và tools/tests vẫn chạy)
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const quick = args.includes('--nhanh');
const filters = args.filter((arg) => !arg.startsWith('--'));
const SLOW_TESTS = new Set(['test-detail-images-ui.js', 'test-all-details-ui.js']);
const isChromeTest =(file) => /-ui\.js$/.test(file) || file === 'test-spiral-images.js';

const unitTests = fs.readdirSync(path.join(ROOT, 'tools', 'tests'))
  .filter((file) => file.endsWith('.test.js'))
  .sort()
  .map((file) => `tools/tests/${file}`);

const scriptTests = fs.readdirSync(path.join(ROOT, 'tools'))
  .filter((file) => /^test-.*\.js$/.test(file))
  .filter((file) => !quick || !isChromeTest(file))
  .filter((file) => !filters.length || filters.some((word) => file.includes(word)))
  .sort();

const steps = [
  { name: 'validate-database', argv: ['tools/validators/validate-database.js'] },
  { name: 'tools/tests', argv: ['--test', ...unitTests] },
  ...scriptTests.map((file) => ({ name: file, argv: [`tools/${file}`] }))
];

const failed = [];
for (const step of steps) {
  const started = Date.now();
  // test-detail-images-ui.js mở lần lượt mọi sản phẩm trên hai cỡ màn hình, cần lâu hơn các bài khác.
  const minutes = SLOW_TESTS.has(step.name) ? 20 : 5;
  const result = spawnSync(process.execPath, step.argv, { cwd: ROOT, encoding: 'utf8', timeout: minutes * 60 * 1000 });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const ok = result.status === 0;
  console.log(`${ok ? 'ĐẠT ' : 'LỖI '} ${step.name} (${seconds}s)`);
  if (!ok) {
    failed.push(step.name);
    const output = `${result.stdout || ''}${result.stderr || ''}${result.error ? String(result.error) : ''}`.trim();
    console.log(output.split('\n').slice(-25).map((line) => `    ${line}`).join('\n'));
  }
}

console.log(`\n${steps.length - failed.length}/${steps.length} bước đạt${quick ? ' (chế độ --nhanh, bỏ bài giao diện)' : ''}.`);
if (failed.length) {
  console.log(`Lỗi: ${failed.join(', ')}`);
  process.exitCode = 1;
}
