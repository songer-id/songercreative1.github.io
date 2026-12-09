const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const idx = pf.indexOf('id="section-step1-input4-photo"');
console.log(pf.substring(idx, idx + 1500));
