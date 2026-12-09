const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('SPEC_TITLE_RECOMMENDATIONS');
if (idx !== -1) {
  console.log(JSON.stringify(pf.substring(idx - 20, idx + 250)));
}
