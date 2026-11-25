'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gland-ui-test-'));
const port = 9334;
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profilePath}`,
  '--allow-file-access-from-files', `file:///${path.join(root, 'Material-Finder.html').replace(/\\/g, '/')}`
], { stdio: 'ignore' });

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function pageTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
      const page = pages.find(item => item.type === 'page' && item.url.startsWith('file:'));
      if (page) return page;
    } catch {}
    await delay(100);
  }
  throw new Error('Chrome page was not ready');
}

async function run() {
  const page = await pageTarget();
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const promise = pending.get(message.id);
    pending.delete(message.id);
    message.error ? promise.reject(new Error(message.error.message)) : promise.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');

  async function inspect(width, height, label) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.reload', { ignoreCache: true });
    await delay(1200);
    const evaluated = await send('Runtime.evaluate', {
      expression: `(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        document.querySelector('[data-line-id="gasket_sheet"]').click();
        await wait(300);
        const gasketGrid = [...document.querySelectorAll('.material-grid')].find(el => el.offsetParent && el.querySelector('.material-card'));
        const gasketColumns = gasketGrid ? getComputedStyle(gasketGrid).gridTemplateColumns.split(' ').length : 0;
        const panelOutline = () => [...document.querySelectorAll('.filter-panel .criteria-group-title, .filter-panel label[for], .filter-panel .gland-field > span')]
          .filter(el => el.offsetParent && !(el.matches('label') && el.closest('.gland-field')))
          .map(el => (el.matches('.criteria-group-title') ? '# ' : '') + el.textContent.replace(/\\s+/g, ' ').trim());
        const gasketOutline = panelOutline();
        const gasketBadges = document.querySelectorAll('.filter-panel .stamp-letter').length;
        const visibleCornerLabels = () => [...document.querySelectorAll('.material-image .material-category')].filter(el => el.offsetParent && getComputedStyle(el).display !== 'none').length;
        const gasketCornerLabels = visibleCornerLabels();
        const gasketCardBadges = document.querySelectorAll('.material-card .performance-badge, .material-card .brand-segment-badge').length;
        const visibleStockBadges = () => [...document.querySelectorAll('.material-card .stock-badge')].filter(el => el.offsetParent && getComputedStyle(el).display !== 'none' && !el.classList.contains('review-badge')).length;
        const gasketStockBadges = visibleStockBadges();
        const gasketInStockBorders = [...document.querySelectorAll('.material-card.is-in-stock')].filter(el => el.offsetParent && getComputedStyle(el).borderTopColor !== getComputedStyle(document.querySelector('.material-card:not(.is-in-stock)')).borderTopColor).length;
        document.querySelector('[data-line-id="gland_packing"]').click();
        await wait(300);
        const results = document.querySelector('#glandPackingResults');
        const grid = document.querySelector('#glandCards');
        const cards = [...(grid?.querySelectorAll('.material-card') || [])];
        const card = cards[0];
        const disclosure = document.querySelector('#glandPackingFilters .gland-filter-disclosure');
        const disclosureSummary = disclosure?.querySelector('summary');
        const gridCss = grid && getComputedStyle(grid);
        const cardCss = card && getComputedStyle(card);
        const compareButtons = cards.map(c => c.querySelector('.card-actions [data-compare-id]')).filter(Boolean);
        let compare = { buttons: compareButtons.length, dialogOpen: false, columns: 0, rows: 0 };
        if (compareButtons.length >= 2) {
          compareButtons[0].click(); compareButtons[1].click(); await wait(100);
          results.querySelector('.compare-tray [data-compare-open]').click(); await wait(200);
          const dialog = results.querySelector('dialog.comparison-dialog');
          const table = dialog?.querySelector('table');
          compare = { buttons: compareButtons.length, dialogOpen: !!dialog?.open, columns: table ? table.querySelectorAll('thead th').length - 1 : 0, rows: table ? table.querySelectorAll('tbody tr:not(.compare-section-header):not(.compare-image-row):not(.compare-extra-row)').length : 0 };
          dialog?.close(); results.querySelector('.compare-tray [data-compare-clear]').click();
        }
        return {
          compare,
          cardCount: cards.length,
          legacyCards: results.querySelectorAll('.gland-card').length,
          gridIsMaterialGrid: !!grid?.classList.contains('material-grid'),
          headerInResults: !!results.querySelector('.results-header-container #glandSearch'),
          countBadge: results.querySelector('.matched-badge-count')?.textContent,
          cardsWithFrame: cards.filter(c => c.querySelector('.material-image') && c.querySelector('.product-brand-row') && c.querySelector('.garlock-limits') && c.querySelector('.card-actions')).length,
          gasketColumns,
          cardsWithVisual: cards.filter(c => c.querySelector('.material-image svg')).length,
          cardsWithPhoto: cards.filter(c => c.querySelector('.material-image img.gland-photo[src^="https://"], .material-image img.gland-photo[src^="data:image/webp"]') || c.querySelector('.material-image [data-photo-failed]')).length,
          cardsEmptyImage: cards.filter(c => c.querySelector('.material-image .gland-photo-empty') && !c.querySelector('[data-photo-failed]')).length,
          filterOrder: panelOutline(),
          gasketOutline,
          cornerLabels: gasketCornerLabels + visibleCornerLabels(),
          gasketCardBadges,
          stockBadges: gasketStockBadges + visibleStockBadges(),
          gasketInStockBorders,
          badges: gasketBadges + document.querySelectorAll('.filter-panel .stamp-letter').length,
          hasApplicationFilter: !!document.querySelector('#glandApplication'),
          photoFallback: await (async () => {
            const img = results.querySelector('.material-image img.gland-photo');
            if (!img) return 'already-fallback';
            const card = img.closest('.material-card');
            img.dispatchEvent(new Event('error'));
            await new Promise(r => setTimeout(r, 50));
            return !card.querySelector('.material-image svg') && !card.querySelector('img.gland-photo') && !!card.querySelector('.gland-photo-empty');
          })(),
          detailPhotoLink: await (async () => {
            results.querySelector('[data-product-id="chesterton-1724"] [data-gland-detail]').click();
            await new Promise(r => setTimeout(r, 50));
            const dialog = results.querySelector('#glandDetailDialog');
            const href = dialog.querySelector('a[data-gland-photo-page]')?.href;
            dialog.close();
            return href;
          })(),
          detailFrame: await (async () => {
            results.querySelector('[data-product-id="chesterton-1724"] [data-gland-detail]').click();
            await new Promise(r => setTimeout(r, 50));
            const dialog = results.querySelector('#glandDetailDialog');
            const gasket = document.querySelector('#detailDialog');
            const frame = {
              sameDialogClass: dialog.classList.contains('detail-dialog') && !!gasket?.classList.contains('detail-dialog'),
              eyebrow: dialog.querySelector('.detail-top .modal-heading .eyebrow')?.textContent.trim(),
              title: dialog.querySelector('.detail-top h2')?.textContent.trim(),
              sidebarImage: !!dialog.querySelector('.detail-layout .detail-sidebar .detail-sidebar-image img'),
              primaryDoc: dialog.querySelector('.detail-sidebar a.primary-button')?.href,
              sections: [...dialog.querySelectorAll('.detail-main-content details.profile-section-card > summary')].map(s => s.querySelector('.ps-number').textContent + ' ' + s.textContent.slice(s.querySelector('.ps-number').textContent.length).replace(/\\s+/g, ' ').trim()),
              openSections: [...dialog.querySelectorAll('.detail-main-content details.profile-section-card')].filter(d => d.open).length
            };
            dialog.querySelector('[data-gland-close]').click();
            frame.closed = !dialog.open;
            return frame;
          })(),
          searchIconPosition: (() => { const icon = results.querySelector('.search-input-wrap svg'); return icon && getComputedStyle(icon).position; })(),
          gridDisplay: gridCss?.display,
          gridColumns: gridCss?.gridTemplateColumns,
          cardBorderStyle: cardCss?.borderTopStyle,
          cardBackground: cardCss?.backgroundColor,
          disclosureOpen: disclosure?.open,
          disclosureSummaryDisplay: disclosureSummary && getComputedStyle(disclosureSummary).display,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const screenshotPath = path.join(os.tmpdir(), `material-finder-gland-fixed-${label}.png`);
    fs.writeFileSync(screenshotPath, Buffer.from(image.data, 'base64'));
    if (!evaluated.result.value) throw new Error(`evaluate failed: ${JSON.stringify(evaluated.exceptionDetails || evaluated.result)}`);
    return { ...evaluated.result.value, screenshotPath };
  }

  const desktop = await inspect(1440, 1000, 'desktop');
  assert.equal(desktop.cardCount, 17);
  assert.equal(desktop.legacyCards, 0, 'no legacy gland-card markup');
  assert.equal(desktop.gridIsMaterialGrid, true);
  assert.equal(desktop.headerInResults, true, 'search sits in the results header like gasket sheet');
  assert.equal(desktop.countBadge, '17');
  assert.equal(desktop.cardsWithFrame, 17, 'every card uses the shared card frame');
  assert.equal(desktop.cardsWithPhoto, 16, 'cards with a manufacturer photo show it');
  assert.equal(desktop.cardsWithVisual, 0, 'no drawn illustrations: a card without a photo stays empty');
  assert.equal(desktop.cardsEmptyImage, 1, 'the one product without a photo has an empty image area');
  assert.notEqual(desktop.photoFallback, false, 'a photo that fails to load leaves the image area empty');
  assert.deepEqual(desktop.filterOrder, ['# Điều kiện làm việc · STAMP + tốc độ trục', 'Tiết diện dây (mm)', 'Nhiệt độ làm việc (°C)', 'Ứng dụng (loại thiết bị)', 'Môi chất', 'Độ pH môi chất', 'Áp suất làm việc (bar)', 'Tốc độ trục (m/s)', '# Hãng và tồn kho', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'gland packing: STAMP + speed group first, brand and stock last');
  assert.deepEqual(desktop.gasketOutline, ['# Điều kiện làm việc · STAMP', 'Độ dày tấm', 'Nhiệt độ làm việc (°C)', 'Ứng dụng thiết bị', 'Môi chất vận hành', 'Áp suất làm việc (bar)', '# Yêu cầu bổ sung', 'Hiệu suất làm kín', 'Chứng chỉ yêu cầu', '# Hãng và tồn kho', 'Phân khúc hãng', 'Hãng sản xuất', 'Tình trạng tồn kho'], 'gasket sheet: STAMP group in S-T-A-M-P order, brand and stock last');
  assert.equal(desktop.badges, 0, 'no STAMP letter badges');
  assert.equal(desktop.cornerLabels, 0, 'no name label in the top-left corner of product images');
  assert.equal(desktop.gasketCardBadges, 0, 'gasket cards show no "Mức" or "EU/G7" badges');
  assert.equal(desktop.stockBadges, 0, 'no stock badge on product cards');
  assert.ok(desktop.gasketInStockBorders > 0, 'in-stock cards keep their blue border');
  assert.equal(desktop.hasApplicationFilter, false, 'the free-text application filter is replaced by STAMP A (equipment type)');
  assert.deepEqual(desktop.detailFrame, {
    sameDialogClass: true,
    eyebrow: 'DÂY TẾT CHÈN / CHESTERTON',
    title: 'Chesterton 1724',
    sidebarImage: true,
    primaryDoc: 'https://chesterton.com/packing-and-gaskets/valve-packing/1724',
    sections: ['1 Nhận dạng', '2 Thành phần và cấu trúc', '3 Giới hạn vận hành (STAMP + tốc độ trục)', '4 Môi chất và ứng dụng', '5 Quy cách sản phẩm', '6 Tiêu chuẩn và chứng nhận', '7 Nguồn dữ liệu'],
    openSections: 3,
    closed: true
  }, 'gland packing detail uses the gasket sheet detail frame');
  assert.equal(desktop.detailPhotoLink, 'https://chesterton.com/packing-and-gaskets/valve-packing/1724', 'detail links to the page the photo came from');
  assert.deepEqual(desktop.compare, { buttons: 17, dialogOpen: true, columns: 2, rows: 11 }, 'gland packing compare works like gasket sheet');
  assert.equal(desktop.searchIconPosition, 'absolute', 'search icon sits inside the box like gasket sheet');
  assert.equal(desktop.gridColumns.split(' ').length, desktop.gasketColumns, 'same column count as gasket sheet');
  assert.equal(desktop.gridDisplay, 'grid');
  assert.ok(desktop.gridColumns.split(' ').length >= 2, `Expected desktop columns, got ${desktop.gridColumns}`);
  assert.equal(desktop.cardBorderStyle, 'solid');
  assert.notEqual(desktop.cardBackground, 'rgba(0, 0, 0, 0)');
  assert.equal(desktop.disclosureOpen, true);
  assert.equal(desktop.disclosureSummaryDisplay, 'none');

  const mobile = await inspect(390, 844, 'mobile');
  assert.equal(mobile.cardCount, 17);
  assert.equal(mobile.gridDisplay, 'grid');
  assert.equal(mobile.gridColumns.split(' ').length, 1);
  assert.equal(mobile.disclosureOpen, false);
  assert.equal(mobile.disclosureSummaryDisplay, 'flex');
  assert.equal(mobile.overflowX, false);
  const interaction = await send('Runtime.evaluate', {
    expression: `(() => {
      document.querySelector('.gland-filter-disclosure > summary').click();
      const equipment = document.querySelector('#glandEquipment');
      equipment.focus();
      equipment.value = 'pump';
      equipment.dispatchEvent(new Event('change', { bubbles: true }));
      return {
        open: document.querySelector('.gland-filter-disclosure').open,
        focus: document.activeElement.id,
        pressureEnabled: !document.querySelector('#glandPressure').disabled
      };
    })()`,
    returnByValue: true
  });
  assert.deepEqual(interaction.result.value, { open: true, focus: 'glandEquipment', pressureEnabled: true });

  socket.close();
  console.log('PASS gland packing desktop and mobile computed layout');
  console.log(`Screenshots: ${desktop.screenshotPath} | ${mobile.screenshotPath}`);
}

run()
  .catch(error => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    chrome.kill();
    await delay(200);
    fs.rmSync(profilePath, { recursive: true, force: true });
  });
