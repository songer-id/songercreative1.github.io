const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 14510 - 14585 ===');
for (let i = 14510; i < 14585; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
