const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('id="btn-slot-add-photo"');
console.log(pf.substring(idx - 100, idx + 400));
