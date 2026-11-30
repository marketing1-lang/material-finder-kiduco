'use strict';

/*
 * Thông tin phiên bản gắn vào app khi dựng (thiết kế docs/superpowers/specs/2026-11-30-feedback-store-design.md §7):
 *   window.APP_BUILD = { version, date, notes }
 * - version: 7 ký tự đầu SHA-256 của mọi file app/ mà index.template nạp → cùng nội dung thì cùng phiên bản
 *   (dựng lại nhiều lần vẫn giống hệt, test "Material-Finder.html khớp app/" không vỡ).
 * - date / notes: database/_system/release-notes.json — [{ date: 'YYYY-MM-DD', items: [chữ…] }], mới nhất đứng đầu.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const NOTES = path.join(ROOT, 'database', '_system', 'release-notes.json');

function readNotes(file = NOTES) {
  if (!fs.existsSync(file)) return [];
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(list) ? list.filter((n) => n && /^\d{4}-\d{2}-\d{2}$/.test(n.date) && Array.isArray(n.items)) : [];
}

function buildInfo(template, appDir, notesFile = NOTES) {
  const files = [...template.matchAll(/(?:src|href)="([^"?#]+)[^"]*"/g)].map((m) => m[1]).filter((f) => !/^(https?:|data:)/.test(f) && f !== 'standalone-runtime.js');
  const h = crypto.createHash('sha256');
  for (const f of [...new Set(files)].sort()) {
    const abs = path.join(appDir, f);
    if (fs.existsSync(abs)) h.update(f).update(fs.readFileSync(abs));
  }
  const notes = readNotes(notesFile);
  h.update(JSON.stringify(notes));
  return { version: h.digest('hex').slice(0, 7), date: notes[0] ? notes[0].date : null, notes: notes.slice(0, 12) };
}

const buildInfoScript = (info) => `window.APP_BUILD=${JSON.stringify(info)};`;

module.exports = { buildInfo, buildInfoScript, readNotes, NOTES };
