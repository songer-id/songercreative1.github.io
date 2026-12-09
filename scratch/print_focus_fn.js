const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const fnIdx = pf.indexOf('function focusAndHighlightValidationTarget');
const nextFnIdx = pf.indexOf('function canActivateTestMode');
console.log(pf.substring(fnIdx, nextFnIdx));
