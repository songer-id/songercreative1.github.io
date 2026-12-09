const fs = require('fs');
const pfLines = fs.readFileSync('js/product-form.js', 'utf8').split('\n');

function printRange(start, end, label) {
  console.log(`=== ${label} (Lines ${start} to ${end}) ===`);
  console.log(pfLines.slice(start - 1, end).join('\n'));
}

printRange(9950, 10080, 'buildProductSpecDrawerHtml and openProductSpecDrawer');
