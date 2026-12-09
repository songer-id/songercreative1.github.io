const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

console.log(pfLines.slice(6840, 6875).join('\n'));
