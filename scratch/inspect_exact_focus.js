const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const fnIdx = pf.indexOf('function focusAndHighlightValidationTarget');
console.log(pf.substring(fnIdx - 100, fnIdx + 4200));
