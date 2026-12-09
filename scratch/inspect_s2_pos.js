const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const s2Start = pf.indexOf('id="step2-footer-actions"');
console.log(pf.substring(s2Start - 300, s2Start + 400));
