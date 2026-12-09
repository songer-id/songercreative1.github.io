const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('function setAffiliateCommissionMode(');
if (idx !== -1) {
  console.log(pf.substring(idx, idx + 1000));
}
