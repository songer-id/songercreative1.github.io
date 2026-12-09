const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 14480 to 14555 ===');
console.log(lines.slice(14480, 14555).join('\n'));

console.log('=== Lines 14645 to 14670 ===');
console.log(lines.slice(14645, 14670).join('\n'));
