const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('function initAffiliateGlobalListeners()');
if (idx !== -1) {
  console.log(pf.substring(idx, idx + 800));
}
