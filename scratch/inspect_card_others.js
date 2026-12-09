const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 18725 - 18825 ===');
for (let i = 18725; i < 18825; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
