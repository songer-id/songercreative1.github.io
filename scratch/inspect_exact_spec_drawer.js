const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Let's locate buildProductSpecDrawerHtml in js/product-form.js
const startIdx = pf.indexOf('function buildProductSpecDrawerHtml(');
const endIdx = pf.indexOf('function openProductSpecDrawer(', startIdx);

console.log('=== EXACT CODE OF buildProductSpecDrawerHtml ===');
console.log(pf.slice(startIdx, endIdx));
