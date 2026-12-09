const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const idx = content.indexOf('function renderFlashbackCard(');
if (idx !== -1) {
  console.log(content.substring(idx, idx + 800));
} else {
  console.log('renderFlashbackCard not found');
}
