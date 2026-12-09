const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 14930 to 14980 ===');
console.log(lines.slice(14930, 14980).join('\n'));
