const fs = require('fs');

console.log('=== AUDITING VARIATION COMBINATION MATRIX & LINKAGES ===');

const pfCode = fs.readFileSync('js/product-form.js', 'utf8');

// 1. Where are combinations generated or handled in product-form.js?
const matrixMatches = [];
pfCode.split('\n').forEach((l, i) => {
  if (l.includes('computeMatrixTierAvailability') || l.includes('combination-matrix') || l.includes('renderMatrixTierCell') || l.includes('combo-summary-cell')) {
    matrixMatches.push(`L${i+1}: ${l.trim()}`);
  }
});

console.log('Matrix Matches:', matrixMatches.length);
matrixMatches.slice(0, 15).forEach(m => console.log('  ' + m));

// 2. Inspect computeMatrixTierAvailability
const compIdx = pfCode.indexOf('function computeMatrixTierAvailability(');
if (compIdx !== -1) {
  console.log('\n=== computeMatrixTierAvailability ===');
  console.log(pfCode.slice(compIdx, compIdx + 1200));
}

