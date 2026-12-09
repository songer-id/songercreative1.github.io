const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

let idx = 0;
while (true) {
  idx = content.indexOf('syncSimulateDiscountUI', idx);
  if (idx === -1) break;
  console.log('Found at', idx, ':\n' + content.substring(idx - 60, idx + 60) + '\n---');
  idx += 20;
}
