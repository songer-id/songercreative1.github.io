const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Find desktop-preview-sidebar markup in product-form.js
const asideIdx = pf.indexOf('id="desktop-preview-sidebar"');
if (asideIdx !== -1) {
  console.log(pf.slice(asideIdx - 100, asideIdx + 1500));
}
