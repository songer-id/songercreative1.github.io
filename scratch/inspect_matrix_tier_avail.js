const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

const idx = code.indexOf('function computeMatrixTierAvailability(');
console.log('=== computeMatrixTierAvailability (Lines 22150 - 22350) ===');
console.log(code.slice(idx, idx + 3000));

