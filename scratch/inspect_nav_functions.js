const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const idx = content.indexOf('id="combination-matrix-section"');
console.log('Index:', idx);
if (idx !== -1) {
  console.log(content.substring(idx - 100, idx + 400));
}
