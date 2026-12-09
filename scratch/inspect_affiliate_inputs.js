const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 14580 - 14730 ===');
for (let i = 14580; i < 14730; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
