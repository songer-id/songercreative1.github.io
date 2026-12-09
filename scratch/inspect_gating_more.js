const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 32470 - 32515 ===');
for (let i = 32470; i < 32515; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}

console.log('=== LINES 34750 - 34770 ===');
for (let i = 34750; i < 34770; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
