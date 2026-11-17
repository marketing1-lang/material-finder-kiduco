(function (root) {
  'use strict';
  function pressureLimit(product, form) {
    const temperature = form.temperature ? +form.temperature.value : 20;
    let points = product.pt2mm?.length ? [...product.pt2mm].reverse() : [];
    if (form.medium && product.pt1mm2) {
      const specific = product.pt1mm2.filter(x => x.ms_chemical == form.medium.id);
      if (specific.length) points = specific.map(x => ({key:x.ms_temperature,value:x.ms_mpa}));
    }
    points.sort((a,b) => Number(a.key) < Number(b.key) ? -1 : Number(a.key) > Number(b.key) ? 1 : 0);
    const index = points.findIndex(point => +point.key >= temperature);
    if (index < 0) return null;
    const upper = points[index], lower = points[index-1];
    return lower ? (temperature-+upper.key)*(+upper.value-+lower.value)/(+upper.key-+lower.key)+ +upper.value : +upper.value;
  }
  function matches(product, form) {
    if (form.pressure || form.temperature) {
      const limit = pressureLimit(product, form);
      const pressure = form.pressure ? +form.pressure.value : 10;
      if (limit === null || !(pressure <= limit)) return false;
    }
    if (form.medium && !product.chemicals.some(x => x.id === form.medium.id)) return false;
    if (form.certificate?.length && !form.certificate.every(cert => product.certificates.some(x => x.id === cert.id))) return false;
    if (form.sealing && product.sealing !== form.sealing.value) return false;
    if (form.tightness && !(Number(product.tightness) <= Number(form.tightness.value))) return false;
    return true;
  }
  function filter(products, form) {
    return [...products].filter(product => matches(product, form)).sort((a,b) => Number(a.favorite)-Number(b.favorite));
  }
  const api = {pressureLimit,matches,filter};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KlingerRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
