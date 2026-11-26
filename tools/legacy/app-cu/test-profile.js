
const fs = require('fs');
const k = JSON.parse(fs.readFileSync('klinger-data.json', 'utf8'));
const g = JSON.parse(fs.readFileSync('garlock-data.json', 'utf8'));
const m = JSON.parse(fs.readFileSync('materials-data.json', 'utf8'));
const ch = JSON.parse(fs.readFileSync('chesterton-data.json', 'utf8'));

require('./profile-engine.js');
const pe = global.ProfileEngine;

const allProds = [
  ...k.products.map(p => ({...p, brand: 'KLINGER'})),
  ...g.products.map(p => ({...p, brand: 'Garlock'})),
  ...m.products,
  ...ch.products
];

console.log('Total products:', allProds.length);

let errors = 0;
for (const p of allProds) {
  try {
    const prof = pe.getMaterialProfile(p);
    if (!prof.identity.brand || !prof.identity.title) throw new Error('Missing identity');
    if (!prof.composition_structure.baseMaterial) throw new Error('Missing baseMaterial');
    if (!prof.pressure_pt_profile.ptType) throw new Error('Missing ptType');
    
    // Test evaluation
    const evalResult = pe.evaluateApplication(p, {
      temperature: { value: 150 },
      pressure: { value: 16 },
      medium: { title: 'Water', id: '1' },
      application: 'Mặt bích đường ống'
    }, { chemicalById: new Map() });
    
    if (evalResult.criteria_table.length !== 5) throw new Error('Criteria table must have 5 rows');
  } catch (e) {
    console.error('Error on product:', p.title || p.id, e.message);
    errors++;
  }
}

if (errors === 0) {
  console.log('SUCCESS: All 71 products successfully validated with ProfileEngine!');
} else {
  console.log('FAILED with', errors, 'errors');
}
