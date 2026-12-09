const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 26730 - 26790 ===');
for (let i = 26730; i < 26790; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
