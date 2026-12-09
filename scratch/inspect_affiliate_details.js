const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 18720 to 18770 ===');
console.log(lines.slice(18720, 18770).join('\n'));
