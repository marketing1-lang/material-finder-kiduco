'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');

const { checkLinks } = require('../validators/check-links.js');

test('checkLinks reports ok, missing, redirected and timed-out links', async (t) => {
  const server = http.createServer((req, res) => {
    if (req.url === '/ok') return res.end('ok');
    if (req.url === '/gone') { res.statusCode = 404; return res.end(); }
    if (req.url === '/redirect') { res.writeHead(301, { Location: '/ok' }); return res.end(); }
    if (req.url === '/head-not-allowed') {
      if (req.method === 'HEAD') { res.statusCode = 405; return res.end(); }
      return res.end('ok');
    }
    // /slow: never answers
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;

  const results = await checkLinks(
    ['/ok', '/gone', '/redirect', '/slow', '/head-not-allowed'].map((p) => base + p),
    { timeoutMs: 300, concurrency: 2 }
  );
  assert.deepEqual(results.map((r) => r.ok), [true, false, true, false, true]);
  assert.equal(results[1].status, 404);
  assert.equal(results[3].status, null);
  assert.match(results[3].error, /timeout/i);
  assert.equal(results[2].status, 200);
});
