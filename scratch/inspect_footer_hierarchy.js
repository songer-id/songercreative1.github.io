const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const idx = content.indexOf('step2-footer-actions');
if (idx !== -1) {
  console.log(content.substring(idx - 200, idx + 600));
}
