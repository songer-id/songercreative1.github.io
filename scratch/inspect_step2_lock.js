const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== LINES 17010 - 17040 ===');
for (let i = 17010; i < 17040; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}

console.log('=== LINES 17270 - 17360 ===');
for (let i = 17270; i < 17360; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
