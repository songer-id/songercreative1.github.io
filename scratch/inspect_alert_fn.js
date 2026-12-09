const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

console.log(pfLines.slice(7385, 7495).join('\n'));
