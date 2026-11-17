(function (root) {
  'use strict';
  const PATTERNS = {
    full_cone: 'Nón đặc – tiết diện tròn',
    square_full_cone: 'Nón đặc – tiết diện vuông',
    flat_fan: 'Quạt dẹt',
    hollow_cone: 'Nón rỗng',
    pneumatic_atomizing: 'Phun khí nén hai môi chất',
    solid_stream: 'Tia thẳng',
    compressed_air: 'Béc khí nén',
    tank_cleaning: 'Vệ sinh bồn',
    nozzle_valve_combination: 'Cụm béc – van',
    spiral: 'Xoắn ốc – nón đặc/nón rỗng'
  };
  const normalize = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
  const number = value => value === '' || value == null ? null : Number(value);
  const same = (a, b) => Math.abs(a - b) < 1e-8;

  function flowAtPressure(product, pressure) {
    const p = number(pressure);
    if (!(p > 0)) return null;
    const points = product.flow_points || [];
    const exact = points.find(point => same(point.pressure_bar, p));
    if (exact) return {...exact, method: 'table'};
    const conversion = product.flow_conversion;
    if (!conversion || !points.length || p < conversion.min_bar || p > conversion.max_bar) return null;
    const ref = points.find(point => point.pressure_bar === conversion.reference_bar);
    if (!ref) return null;
    return {pressure_bar: p, flow_l_min: ref.flow_l_min * Math.pow(p / ref.pressure_bar, conversion.exponent), method: 'manufacturer_formula'};
  }

  function angleAtPressure(product, pressure) {
    const points = product.angle_points || [];
    const exact = points.find(point => same(point.pressure_bar, Number(pressure)));
    if (exact) return {angle_deg: exact.angle_deg, method: 'table', pressure_bar: exact.pressure_bar};
    if (product.angle_options_deg?.length) return {angles_deg: product.angle_options_deg, method: 'options', pressure_bar: product.angle_reference_pressure_bar};
    // Nominal angle is searchable, but is not substituted for an angle measured at a different pressure.
    return product.nominal_angle_deg == null ? null : {angle_deg: product.nominal_angle_deg, method: 'nominal', pressure_bar: product.angle_reference_pressure_bar ?? null};
  }

  function dimensionOptions(product, criteria = {}) {
    const options = product.dimension_options || [];
    return criteria.connection ? options.filter(option => option.connection_id === criteria.connection) : options;
  }

  function dimensionPair(value) {
    if (!value) return null;
    const [length, width] = String(value).split('x').map(Number);
    return Number.isFinite(length) && Number.isFinite(width) && length > 0 && width > 0 ? {length, width} : null;
  }

  function inventoryStatus(product) {
    if (product.stock_status === 'in_stock') return 'in_stock';
    if (product.stock_status === 'out_of_stock' || product.stock_status === 'order') return 'out_of_stock';
    return 'unknown';
  }

  function validate(criteria) {
    for (const [key, label] of [['pressure_bar', 'Áp suất'], ['flow_l_min', 'Lưu lượng']]) {
      const value = number(criteria[key]);
      if (value != null && (!Number.isFinite(value) || value <= 0)) return label + ' phải lớn hơn 0.';
    }
    if (criteria.dimension_pair && !dimensionPair(criteria.dimension_pair)) return 'Kích thước phải theo cặp dài × rộng.';
    const tolerance = number(criteria.tolerance_percent);
    if (tolerance != null && (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 100)) return 'Dung sai lưu lượng phải nằm trong 0–100%.';
    const angle = number(criteria.angle_deg);
    if (angle != null && (!Number.isFinite(angle) || angle < 0 || angle > 180)) return 'Góc phun phải nằm trong 0–180°.';
    if (number(criteria.flow_l_min) != null && number(criteria.pressure_bar) == null) return 'Nhập áp suất để đối chiếu lưu lượng tại cùng điều kiện.';
    return '';
  }

  function assess(product, criteria) {
    const checks = [];
    const add = (key, status, text) => checks.push({key, status, text});
    for (const [key, field] of [['brand', 'brand'], ['pattern', 'pattern']]) {
      if (criteria[key]) add(key, product[field] === criteria[key] ? 'pass' : 'fail', product[field]);
    }
    if (criteria.stock_status) {
      const stock = inventoryStatus(product);
      const stockLabels = {in_stock: 'Tồn kho', out_of_stock: 'Không tồn kho', unknown: 'Chưa xác nhận tồn kho'};
      add('stock_status', stock === criteria.stock_status ? 'pass' : 'fail', stockLabels[stock]);
    }
    const material = criteria.material, connection = criteria.connection;
    if (material) {
      const genericStainless = /^ss/.test(material) && product.materials?.some(x => x.id === 'stainless_generic');
      add('material', (product.materials || []).some(x => x.id === material) ? 'pass' : product.materials?.length && !genericStainless ? 'fail' : 'review', 'Vật liệu theo dòng catalogue');
    }
    if (connection) {
      const size = connection.split('-').at(-1);
      const unspecifiedSameSize = product.connections?.some(x => x.id.startsWith('unspecified-') && x.id.endsWith('-' + size));
      add('connection', (product.connections || []).some(x => x.id === connection) ? 'pass' : product.connections?.length && !unspecifiedSameSize ? 'fail' : 'review', 'Đầu nối theo dòng catalogue');
    }
    if (material && connection && product.configurations) {
      add('configuration', product.configurations.some(x => x.material_id === material && x.connection_id === connection) ? 'pass' : 'fail', 'Tổ hợp vật liệu và đầu nối được ghi trong bảng hãng');
    }
    const flow = flowAtPressure(product, criteria.pressure_bar);
    if (number(criteria.pressure_bar) != null) add('pressure_point', flow ? 'pass' : 'review', flow ? 'Có lưu lượng tại áp suất đối chiếu' : 'Chưa có lưu lượng tại áp suất này; không coi dải bảng là áp suất thiết kế');
    const targetFlow = number(criteria.flow_l_min);
    if (targetFlow != null) {
      const tolerance = number(criteria.tolerance_percent) ?? 0;
      const delta = targetFlow * tolerance / 100;
      const withinTolerance = flow && flow.flow_l_min + 1e-8 >= targetFlow - delta && flow.flow_l_min - 1e-8 <= targetFlow + delta;
      add('flow', flow ? (withinTolerance ? 'pass' : 'fail') : 'review', flow ? `Lưu lượng tại cùng áp suất trong dung sai ±${tolerance}%` : 'Thiếu điểm lưu lượng để đối chiếu');
    }
    const angle = angleAtPressure(product, criteria.pressure_bar);
    if (number(criteria.angle_deg) != null) {
      const actual = angle && (angle.method === 'table' || (angle.method === 'options' && same(angle.pressure_bar, Number(criteria.pressure_bar))) || (angle.method === 'nominal' && !product.angle_points?.length && (!angle.pressure_bar || same(angle.pressure_bar, Number(criteria.pressure_bar)))));
      const matchesAngle = angle && (angle.angles_deg ? angle.angles_deg.some(value => same(value, Number(criteria.angle_deg))) : same(angle.angle_deg, Number(criteria.angle_deg)));
      add('angle', actual ? (matchesAngle ? 'pass' : 'fail') : 'review', actual ? 'Góc phun theo dữ liệu hãng' : 'Chỉ có góc danh định hoặc góc ở áp suất khác');
    }
    const selectedDimension = dimensionPair(criteria.dimension_pair);
    if (selectedDimension) {
      const options = dimensionOptions(product, criteria);
      if (!options.length) {
        add('dimensions', 'review', 'Chưa có kích thước bao dài × rộng trong tài liệu đã nhập');
      } else {
        const fits = options.some(option => same(option.length_mm, selectedDimension.length) && same(option.width_mm, selectedDimension.width));
        add('dimensions', fits ? 'pass' : 'fail', fits ? 'Có cấu hình đúng cặp kích thước đã chọn' : 'Không có cấu hình đúng cặp kích thước đã chọn');
      }
    }
    if (product.quality_flags?.length) add('source_quality', 'review', product.quality_flags.join(' '));
    const status = checks.some(x => x.status === 'fail') ? 'fail' : checks.some(x => x.status === 'review') ? 'review' : checks.length ? 'pass' : 'catalogue';
    return {product, status, checks, flow, angle};
  }

  function create(data) {
    const products = data.products || [];
    for (const product of products) product.stock_status = inventoryStatus(product);
    return {
      products,
      sources: new Map((data.sources || []).map(source => [source.id, source])),
      filter(criteria = {}) {
        const error = validate(criteria);
        if (error) return {error, matches: [], excluded: 0};
        const query = normalize(criteria.query);
        const searched = products.filter(p => !query || normalize([p.brand, p.code, p.series, p.title, ...(p.aliases || [])].join(' ')).includes(query));
        const assessed = searched.map(p => assess(p, criteria));
        const matches = assessed.filter(row => row.status !== 'fail' && (criteria.include_unknown !== false || row.status !== 'review'));
        return {error: '', matches, excluded: assessed.length - matches.length};
      }
    };
  }
  const api = {PATTERNS, normalize, flowAtPressure, angleAtPressure, dimensionOptions, inventoryStatus, validate, assess, create};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NozzleCatalog = api;
})(typeof window !== 'undefined' ? window : globalThis);