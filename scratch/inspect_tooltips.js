const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 650 to 800 ===');
console.log(lines.slice(650, 800).join('\n'));

console.log('=== Lines 800 to 905 ===');
console.log(lines.slice(800, 905).join('\n'));
