const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('id="custom-select-dimension-unit"');
if (idx !== -1) {
  const lineNo = pf.substring(0, idx).split('\n').length;
  console.log('id="custom-select-dimension-unit" at line ' + lineNo);
  console.log(pf.substring(idx - 200, idx + 800));
}
