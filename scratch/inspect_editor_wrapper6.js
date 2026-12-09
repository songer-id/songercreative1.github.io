const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const search = 'id="rich-text-editor-wrapper"';
const idx = pf.indexOf(search);
if (idx !== -1) {
  console.log(pf.substring(idx + 7000, idx + 9500));
}
