const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 14575 to 14640 ===');
console.log(lines.slice(14575, 14640).join('\n'));
