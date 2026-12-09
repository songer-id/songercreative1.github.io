const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

function printRange(start, end, label) {
  console.log(`=== ${label} (Lines ${start} to ${end}) ===`);
  console.log(pfLines.slice(start - 1, end).join('\n'));
}

printRange(7550, 7689, 'Header Buttons & Test Mode Switch');
printRange(10830, 10885, 'Add Cart & Buy Now Buttons in Preview');
