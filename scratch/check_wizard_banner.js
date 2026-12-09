const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const fnIdx = pf.indexOf('function showWizardErrorBanner');
console.log(pf.substring(fnIdx, fnIdx + 1500));
