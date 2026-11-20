'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..', '..');

function readJson(relativePath, fallback) {
  const filePath = path.join(workspaceRoot, relativePath);
  return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : fallback;
}

const products = readJson('database/catalogs/steel/steel-equipment/products.json', []);
const brands = readJson('database/_system/brands.json', []);
const category = readJson('database/catalogs/steel/steel-equipment/category.json', {});
const incoming = readJson('database/_incoming/steel-equipment/vuhz-research.json', {});
const vuhzProducts = products.filter((product) => product.brandId === 'vuhz');

function isOfficialVuhzUrl(url) {
  const hostname = new URL(url).hostname;
  return hostname === 'vuhz.cz' || hostname.endsWith('.vuhz.cz');
}

function requireProduct(model) {
  const product = vuhzProducts.find((item) => item.model === model);
  assert.ok(product, `missing VUHŽ model ${model}`);
  return product;
}

test('VUHŽ batch registers one manufacturer and ten steel-equipment families', () => {
  assert.deepEqual(brands.find((brand) => brand.id === 'vuhz'), { id: 'vuhz', label: 'VUHŽ', status: 'known' });
  assert.equal(vuhzProducts.length, 10);
  assert.equal(new Set(vuhzProducts.map((product) => product.id)).size, 10);
  assert.equal(category.migrationStatus, 'partial');
  assert.deepEqual(
    vuhzProducts.map((product) => product.model).sort(),
    [
      'Cooling Beds', 'Gas Regulation and Control', 'MAWIS', 'MLM System', 'Purging Plug Testing',
      'Reduction and Sizing Rolls', 'Roller Conveyors', 'Special Rolled Sections', 'Stopper Rod Drive', 'Wire Feeders'
    ].sort()
  );
  for (const product of vuhzProducts) {
    assert.equal(product.categoryId, 'steel-equipment', product.id);
    assert.equal(product.brandId, 'vuhz', product.id);
    assert.equal(product.status, 'needs-review', product.id);
    assert.ok(product.sources.every((source) => isOfficialVuhzUrl(source.url)), product.id);
    assert.ok(
      product.sources.every((source) => ['2026-11-19', '2026-11-20'].includes(source.accessedAt)),
      product.id
    );
  }
  assert.equal(incoming.promotedRecordCount, 10);
});

test('mold-level system retains only clearly mapped official measurement features', () => {
  const product = requireProduct('MLM System');
  assert.equal(product.specifications.measurement_principle, 'electromagnetic');
  assert.deepEqual(product.specifications.evaluation_units, ['SH-D', '3SH-D']);
  assert.deepEqual(product.specifications.evaluation_unit_signal_options, {
    'SH-D': {
      signal_count: 1,
      signals: ['mold level']
    },
    '3SH-D': {
      signal_count: 3,
      signals: [
        'mold level for control',
        'local level left from the submerged entry nozzle',
        'local level right from the submerged entry nozzle'
      ]
    }
  });
  assert.deepEqual(product.specifications.response_time_s, { min: 0.1, max: 2.5 });
  assert.equal(product.specifications.signal_standard_deviation_mm, '< ±0.5');
  assert.deepEqual(product.specifications.evaluation_unit_sh_d, {
    power_supply: '1 / N / PE AC 110–240 V, 50/60 Hz, 150 VA',
    excess_voltage_category: 'II (IEC 664)',
    dimensions_mm: [550, 360, 220],
    mass_kg: 21,
    protection: 'IP65',
    ambient_temperature_c: { min: 0, max: 60 },
    relative_humidity_percent: 90,
    humidity_condition: 'non-condensing',
    communication: ['Profibus DP', 'EtherNet/IP', 'hard wire by user interface SH-DI'],
    analog_output: { signal: 'global mold level', current_ma: '4–20', reference_period_ms: 20 },
    analog_inputs: ['EMBR current transducer', 'MEMS current transducer'],
    digital_inputs: ['DI1 — mold oscillations', 'DI2 — reserve']
  });
  assert.deepEqual(product.specifications.measurement_ranges, {
    slab_min_100x600_or_bloom_min_260x350_mm: {
      typical_mm_by_source: [
        { min: 20, max: 160, source: 'equipment.pdf', page: 2, revision: '11/2023' },
        { min: 20, max: 180, source: 'mold_level.pdf', page: 11, revision: '11/2023' }
      ],
      nominal_control_mm: { min: 60, max: 100 },
      approximate_minimum_for_autostart_mm: 220
    },
    bloom_min_200x200_mm: {
      typical_mm: { min: 0, max: 120 },
      nominal_control_mm: { min: 40, max: 60 },
      approximate_minimum_for_autostart_mm: 140
    }
  });
  assert.deepEqual(product.specifications.catalogue_size_table, {
    page: 11,
    columns: [
      'Mold condition',
      'Typical measuring range in [mm] below the top edge of the copper mold plate:',
      'Nominal range in [mm] recommended for the automatic mold level control:',
      'Minimum mold level that can be approximately indicated (for auto-start purposes only):'
    ],
    rows: [
      {
        size: 'slab min 100 x 600 mm or bloom min 260 x 350 mm',
        values: {
          'Typical measuring range in [mm] below the top edge of the copper mold plate:': '20 to 180 mm',
          'Nominal range in [mm] recommended for the automatic mold level control:': '60 to 100 mm',
          'Minimum mold level that can be approximately indicated (for auto-start purposes only):': '220 mm'
        }
      },
      {
        size: 'bloom min 200 x 200 mm',
        values: {
          'Typical measuring range in [mm] below the top edge of the copper mold plate:': '0 to 120 mm',
          'Nominal range in [mm] recommended for the automatic mold level control:': '40 to 60 mm',
          'Minimum mold level that can be approximately indicated (for auto-start purposes only):': '140 mm'
        }
      }
    ]
  });
  assert.equal(product.specifications.linearity_percent_of_measuring_range, '±3');
  assert.deepEqual(product.specifications.long_term_stability, { duration_h: 8, reference_level_mm: 80, max_drift_mm: '±5' });
  assert.deepEqual(product.specifications.electromagnetic_sensors.minimum_mold_size_mm, { slab: [100, 600], bloom: [180, 180] });
  assert.equal(product.specifications.electromagnetic_sensors.sensor_cable_length_max_m, 15);
  assert.equal(product.specifications.electromagnetic_sensors.relative_humidity_percent, 100);
  assert.equal(product.specifications.electromagnetic_sensors.body_material, 'solid block from stainless heat-resisted steel');
  assert.equal(product.specifications.electromagnetic_sensors.short_time_overflow_protection, 'efficient water cooling');
  assert.deepEqual(product.specifications.configuration_schematic_interfaces, {
    pages: [6, 7, 8, 9, 10],
    cooling_water_connection: 'R1/2',
    overpressure_protection: {
      pressure: '0,01÷0,03 MPa (0,1÷0,3 bar)',
      connection: 'G1/4'
    },
    service_interface: 'SH-DS — Service (USB)',
    optional_user_interface: 'SH-DI — Analog I/O / Digital I/O',
    standard_signal: 'MOLD OSCILLATION',
    optional_signal: 'EMS / EMBR signal',
    outputs: ['PLC communication', 'Analogue Output (4÷20mA)']
  });
  assert.equal(product.specifications.caster_configurations.length, 5);
  assert.ok(product.specifications.diagnostics.includes('SELF-TEST of detector electronic part'));
  assert.ok(product.specifications.installation_conditions.includes('ferromagnetic phase below 1% near sensor when MEMS, FC mold or EMBR is used'));
  assert.ok(product.sources.some((source) => source.url.endsWith('/equipment.pdf') && source.page === 2));
  assert.ok(product.sources.some((source) => source.url.endsWith('/level-measurement/general')));

  const conflict = incoming.sourceConflicts.find((item) => item.field === 'MLM System — typical measuring range');
  assert.deepEqual(conflict, {
    field: 'MLM System — typical measuring range',
    condition: 'slab min 100 x 600 mm or bloom min 260 x 350 mm',
    equipmentBrochure112023: '20 to 160 mm',
    moldLevelBrochure112023: '20 to 180 mm',
    decision: 'Giữ cả hai giá trị theo nguồn; không chọn một giới hạn trên để lọc thiết bị trước khi VUHŽ xác nhận.'
  });
});

test('stopper-drive family retains force ratings paired with all four official VUN4 types', () => {
  const product = requireProduct('Stopper Rod Drive');
  const columns = ['Rated Speed', 'Nominal AC Voltage', 'Rated Torque', 'Rated AC Current', 'Motor max Torque', 'Motor max Current', 'Motor max Temperature', 'Continuous Force Rating', 'Peak Force', 'Nominal Speed', 'Stroke', 'Protection', 'Surrounding Temp. Range', 'Power', 'Weight', 'Pitch of Ball Screw', 'Ball Screw Diameter'];
  assert.deepEqual(product.specifications.catalogue_size_table, {
    page: 3,
    source_format: 'scanned image table',
    columns,
    rows: [
      { size: 'VUN4-0750/10', values: { 'Rated Speed': '3000 min⁻¹', 'Nominal AC Voltage': '380 V', 'Rated Torque': '6,1 Nm', 'Rated AC Current': '5,14 A', 'Motor max Torque': '22,5 Nm', 'Motor max Current': '22,35 A', 'Motor max Temperature': '145 °C', 'Continuous Force Rating': '3 756 N', 'Peak Force': '10 000 N', 'Nominal Speed': '500 mm/s', 'Stroke': '120 mm', 'Protection': 'IP 64', 'Surrounding Temp. Range': '-20 ÷ +90 °C', 'Power': '1,91 kW', 'Weight': '16 kg', 'Pitch of Ball Screw': '10 mm/rev', 'Ball Screw Diameter': '20 mm' } },
      { size: 'VUN4-0750/5', values: { 'Rated Speed': '3000 min⁻¹', 'Nominal AC Voltage': '380 V', 'Rated Torque': '6,1 Nm', 'Rated AC Current': '5,14 A', 'Motor max Torque': '22,5 Nm', 'Motor max Current': '22,35 A', 'Motor max Temperature': '145 °C', 'Continuous Force Rating': '7 512 N', 'Peak Force': '10 000 N', 'Nominal Speed': '250 mm/s', 'Stroke': '120 mm', 'Protection': 'IP 64', 'Surrounding Temp. Range': '-20 ÷ +90 °C', 'Power': '1,91 kW', 'Weight': '16 kg', 'Pitch of Ball Screw': '5 mm/rev', 'Ball Screw Diameter': '20 mm' } },
      { size: 'VUN4-0960/5', values: { 'Rated Speed': '3000 min⁻¹', 'Nominal AC Voltage': '380 V', 'Rated Torque': '7,7 Nm', 'Rated AC Current': '6,0 A', 'Motor max Torque': '29,0 Nm', 'Motor max Current': '27,0 A', 'Motor max Temperature': '145 °C', 'Continuous Force Rating': '9 483 N', 'Peak Force': '13 400 N', 'Nominal Speed': '250 mm/s', 'Stroke': '120 mm', 'Protection': 'IP 64', 'Surrounding Temp. Range': '-20 ÷ +90 °C', 'Power': '2,43 kW', 'Weight': '16,5 kg', 'Pitch of Ball Screw': '5 mm/rev', 'Ball Screw Diameter': '20 mm' } },
      { size: 'VUN4-1130/5', values: { 'Rated Speed': '3000 min⁻¹', 'Nominal AC Voltage': '380 V', 'Rated Torque': '8,8 Nm', 'Rated AC Current': '7,4 A', 'Motor max Torque': '34,0 Nm', 'Motor max Current': '28,0 A', 'Motor max Temperature': '145 °C', 'Continuous Force Rating': '10 837 N', 'Peak Force': '32 740 N', 'Nominal Speed': '250 mm/s', 'Stroke': '120 mm', 'Protection': 'IP 64', 'Surrounding Temp. Range': '-20 ÷ +90 °C', 'Power': '2,76 kW', 'Weight': '17,0 kg', 'Pitch of Ball Screw': '5 mm/rev', 'Ball Screw Diameter': '20 mm' } }
    ]
  });
  assert.deepEqual(product.specifications.summary_ranges, {
    rated_torque_nm: { min: 6.1, max: 8.8 },
    continuous_force_n: { min: 3756, max: 10837 },
    peak_force_n: { min: 10000, max: 32740 },
    nominal_speed_mm_s: { min: 250, max: 500 },
    power_kw: { min: 1.91, max: 2.76 },
    weight_kg: { min: 16, max: 17 }
  });
  assert.equal(product.specifications.positioning_precision_mm, '±0.01');
  assert.deepEqual(product.specifications.drawing_dimensions_mm, { retracted_piston_length: { min: 698, max: 728 }, stroke: 120, fixing_pin_diameter: 25 });
  assert.equal(product.specifications.components.length, 8);
  assert.ok(product.specifications.features.includes('brushless motor'));
  assert.deepEqual(product.specifications.inverter_options, ['Kollmorgen S700', 'Kollmorgen AKD', 'Siemens']);
  assert.ok(product.sources.some((source) => source.page === 3));
});

test('gas regulation family records only source-scoped gas and control architecture', () => {
  const product = requireProduct('Gas Regulation and Control');
  assert.equal(product.specifications.protection_gas, 'argon');
  assert.equal(product.specifications.control_architecture, 'Siemens PLC');
  assert.equal(product.specifications.flow_meter.principle, 'mass');
  assert.equal(product.specifications.flow_meter.type, 'precise electronic');
  assert.equal(product.specifications.optional_superior_control_system_connection, true);
  assert.deepEqual(product.specifications.systems, [
    'inert-gas blowing regulation and control for EAF, EIF and BOF vessels',
    'ladle and tundish inert-gas flow control with automatic quick-acting coupling',
    'multi-circuit argon protection of steel flow between ladle, tundish and CCM mold'
  ]);
  assert.ok(product.sources.some((source) => source.url.includes('/gas-regulation-systems')));
});

test('wire-feeder source conflict remains explicit instead of choosing one strand count', () => {
  const product = requireProduct('Wire Feeders');
  assert.deepEqual(product.specifications.wire_diameter_mm, { min: 8, max: 16 });
  assert.deepEqual(product.specifications.strands_foundries_web, { min: 1, max: 2 });
  assert.deepEqual(product.specifications.strands_steelworks_web, { min: 2, max: 6 });
  assert.deepEqual(product.specifications.strands_brochure_2023, { min: 1, max: 6 });
  assert.equal(product.specifications.production_since, 1986);
  assert.deepEqual(product.specifications.accessories, [
    'telescopic feeding tubes including water-cooled versions',
    'inlet and outlet guide pipes with guiding rolls',
    'electronic wire-end detection',
    'hydraulic or pneumatic cutting device',
    'remote control from superior PLC or computer'
  ]);
  assert.deepEqual(product.specifications.services, ['repair', 'revamping', 'spare-parts supply']);
  assert.ok(product.notes.some((note) => note.includes('1–2') && note.includes('2–6') && note.includes('1–6')));
});

test('MAWIS and purging-plug records retain every published process fact without invented ranges', () => {
  const mawis = requireProduct('MAWIS');
  assert.equal(mawis.specifications.acronym, 'Magnesium Wire Injection System');
  assert.equal(mawis.specifications.fume_handling, 'reactive fumes drawn off and captured in efficient filters');
  assert.equal(mawis.specifications.station_dimension_basis, 'mass of treated cast iron in the ladle');
  assert.deepEqual(mawis.specifications.benefits, ['economical', 'accurate', 'repeatable', 'environmentally friendly']);
  const purging = requireProduct('Purging Plug Testing');
  assert.equal(purging.specifications.test_object, 'porous purging plug');
  assert.equal(purging.specifications.measured_property, 'permeability');
  assert.equal(purging.specifications.standard_test_limits_published, false);
});

test('roller conveyors and cooling beds remain customer-specific when no standard range is published', () => {
  for (const model of ['Roller Conveyors', 'Cooling Beds']) {
    const product = requireProduct(model);
    assert.equal(product.specifications.machine_type, 'single-purpose machine');
    assert.deepEqual(product.specifications.design_documentation, ['VUHŽ own design', 'customer-supplied documentation']);
    assert.equal(product.specifications.parameter_customization, true);
    assert.deepEqual(product.specifications.lifecycle_services, ['repair', 'modernization']);
    assert.equal(product.specifications.standard_dimensional_range_published, false);
  }
});

test('rolled-section source conflict and orientation limits stay attached to the family', () => {
  const product = requireProduct('Special Rolled Sections');
  assert.equal(product.specifications.max_piece_mass_current_web_kg, 250);
  assert.equal(product.specifications.max_piece_mass_brochure_2023_kg, 350);
  assert.deepEqual(product.specifications.meter_mass_kg_per_m, { min: 3, max: 30 });
  assert.equal(product.specifications.max_section_width_mm, 160);
  assert.equal(product.specifications.min_section_thickness_mm, 4);
  assert.deepEqual(product.specifications.straightened_rod_length_mm, { min: 3000, max: 12000 });
  assert.deepEqual(product.specifications.surface_standards, ['EN 10163-3 class C', 'EN 10221 class C']);
  assert.deepEqual(product.specifications.optimal_production_batch_t, { min: 20, max: 130 });
  assert.equal(product.specifications.minimum_production_batch_t, 5);
  assert.deepEqual(product.specifications.circumscribed_rectangle_sides_sum_max_mm, { asymmetrical: 160, symmetrical: 230 });
  assert.deepEqual(product.specifications.production_possibility_diagram, { page: 3, x_axis: 'a + b [mm]', x_range_mm: { min: 20, max: 240 }, y_axis: 't [mm]', y_range_mm: { min: 0, max: 40 }, use: 'orientational' });
  assert.ok(product.notes.some((note) => note.includes('250 kg') && note.includes('350 kg')));
  assert.ok(product.notes.some((note) => note.includes('định hướng')));
});

test('reduction and sizing rolls preserve the official tube-mill range', () => {
  const product = requireProduct('Reduction and Sizing Rolls');
  assert.deepEqual(product.specifications.main_diameter_series_mm, { min: 220, max: 900 });
  assert.equal(product.specifications.max_tube_diameter_mm, 500);
  assert.deepEqual(product.specifications.construction, ['monolayer', 'double-layer']);
  assert.deepEqual(product.specifications.quality_checks, ['whole process controlled and monitored', 'chemical and mechanical properties', 'dimensions and tolerances', 'accredited laboratory testing']);
  assert.deepEqual(product.specifications.centrifugal_casting_capabilities, {
    maximum_raw_casting_weight_kg: 1500,
    maximum_length_mm: 4000,
    maximum_outer_diameter_mm: 1000,
    minimum_inner_diameter_mm: 60,
    minimum_inner_diameter_condition: 'depends on wall thickness',
    materials: ['cast irons', 'alloy steels', 'chromium steels', 'nickel-based alloys', 'superalloys', 'non-standard materials', 'double-layer materials', 'special chemical composition on request'],
    finalization: ['CNC lathe-turning', 'milling', 'grinding', 'fluting', 'coating', 'nitriding', 'neck pressing', 'dynamic balancing'],
    offer_processing_days: { min: 1, max: 5 },
    single_piece_production: true
  });
  assert.ok(product.applications.includes('Máy cán ống liền mạch'));
  assert.ok(product.applications.includes('Máy cán ống hàn'));
});

test('incoming research keeps KIDUCO commercial context separate from technical sources', () => {
  assert.equal(incoming.brandId, 'vuhz');
  assert.equal(incoming.kiducoContext.role, 'Vietnam representative context only');
  assert.ok(incoming.kiducoContext.url.includes('kiduco.com.vn'));
  assert.ok(incoming.officialSources.every((source) => isOfficialVuhzUrl(source.url)));
  assert.equal(incoming.archivedCatalogues.length, 7);
  assert.ok(incoming.archivedCatalogues.every((item) => item.document.startsWith('database/sources/vuhz/')));
  assert.ok(incoming.archivedCatalogues.every((item) => /^[a-f0-9]{64}$/.test(item.sha256)));
  assert.equal(incoming.productResearch.length, 10);
  for (const research of incoming.productResearch) {
    assert.ok(['extracted', 'not-published'].includes(research.catalogueSizeTableStatus), research.model);
    assert.ok(research.imageCandidates.length > 0 || research.imageStatus === 'no exact line image found', research.model);
    assert.ok(Array.isArray(research.omissions), research.model);
  }
});

test('every VUHŽ family explicitly provides or accounts for a catalogue size table', () => {
  for (const product of vuhzProducts) {
    const table = product.specifications.catalogue_size_table;
    if (['MLM System', 'Stopper Rod Drive'].includes(product.model)) {
      assert.ok(table && table.rows.length > 0, product.model);
    } else {
      assert.equal(table, null, product.model);
      assert.match(product.specifications.catalogue_size_table_note, /không công bố bảng theo cỡ/i, product.model);
    }
  }
});
