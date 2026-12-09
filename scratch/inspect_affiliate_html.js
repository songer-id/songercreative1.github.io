const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 14469 to 14720 ===');
console.log(lines.slice(14468, 14720).join('\n'));
