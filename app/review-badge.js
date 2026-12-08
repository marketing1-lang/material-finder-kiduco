(function (root) {
  'use strict';
  /* Nhãn "Đã kiểm tra" trên thẻ của mọi dòng (dữ liệu: app/review-data.js, sinh từ database).
   * Thẻ của khung spec-line-finder tự có nhãn (.spec-reviewed) → bỏ qua. */
  const DATA = root.REVIEW_DATA || {};
  function idOf(card) {
    if (card.dataset.productId) return card.dataset.productId;
    for (const el of card.querySelectorAll('*')) {
      const key = Object.keys(el.dataset).find((k) => k === 'product' || k === 'productId' || /Detail$/.test(k));
      if (key && el.dataset[key]) return el.dataset[key];
    }
    return null;
  }
  function decorate() {
    const line = DATA[root.MaterialFinderState?.line];
    if (!line) return;
    document.querySelectorAll('.material-card').forEach((card) => {
      const row = card.querySelector('.product-brand-row');
      if (!row || card.querySelector('.spec-reviewed')) return;
      const review = line[idOf(card)];
      if (!review) return;
      const tag = document.createElement('span');
      tag.className = 'spec-reviewed';
      tag.textContent = 'Đã kiểm tra';
      tag.title = `${review.by} · ${String(review.at).slice(0, 10)}`;
      row.appendChild(tag);
    });
  }
  let queued = false;
  const schedule = () => { if (!queued) { queued = true; root.requestAnimationFrame(() => { queued = false; decorate(); }); } };
  new MutationObserver(schedule).observe(document.body, { subtree: true, childList: true });
  schedule();
})(window);
