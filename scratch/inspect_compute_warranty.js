const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('computeWarrantyPeriod');
if (idx !== -1) {
  const lineNo = pf.substring(0, idx).split('\n').length;
  console.log('computeWarrantyPeriod at line ' + lineNo);
  console.log(pf.substring(idx - 100, idx + 500));
}
