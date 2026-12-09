const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 17880 to 17935 (Diskon Bulanan) ===');
console.log(lines.slice(17880, 17935).join('\n'));

console.log('=== Lines 18030 to 18080 (Potongan Diskon) ===');
console.log(lines.slice(18030, 18080).join('\n'));
