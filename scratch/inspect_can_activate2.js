const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const fnIdx = pf.indexOf('function canActivateTestMode(');
if (fnIdx !== -1) {
  console.log(pf.slice(fnIdx + 800, fnIdx + 2000));
}
