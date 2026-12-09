const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

// 1. Audit callers of showCartSimulationConfirmModal
console.log('=== CALLERS OF showCartSimulationConfirmModal ===');
pfLines.forEach((l, idx) => {
  if (l.includes('showCartSimulationConfirmModal')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});

// 2. Audit callers of showBuySimulationConfirmModal
console.log('\n=== CALLERS OF showBuySimulationConfirmModal ===');
pfLines.forEach((l, idx) => {
  if (l.includes('showBuySimulationConfirmModal')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});

// 3. Audit callers of showPreviewTestModeAlert
console.log('\n=== CALLERS OF showPreviewTestModeAlert ===');
pfLines.forEach((l, idx) => {
  if (l.includes('showPreviewTestModeAlert')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
