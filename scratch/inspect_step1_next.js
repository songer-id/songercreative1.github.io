const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
console.log(pf.split('\n').slice(32750, 32780).join('\n'));
