const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const idx = pf.indexOf('loadProductForEdit(');
const endIdx = pf.indexOf('materialsState =', idx);
const snippet = pf.substring(idx, endIdx);

let pos = 0;
while ((pos = snippet.indexOf('affiliate', pos)) !== -1) {
  console.log(snippet.substring(pos - 10, pos + 80).replace(/\n/g, ' '));
  pos += 'affiliate'.length;
}
