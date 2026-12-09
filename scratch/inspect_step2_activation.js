const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 14030 - 14120 ===');
for (let i = 14030; i < 14120; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
