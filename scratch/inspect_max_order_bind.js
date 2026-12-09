const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('function bindSingleMaxOrderEvents()');
if (idx !== -1) {
  const endFn = pf.indexOf('function bindVariantMaxOrderEvents()', idx);
  console.log(pf.substring(idx, endFn !== -1 ? endFn : idx + 2000));
}
