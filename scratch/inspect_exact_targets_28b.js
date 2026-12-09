const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

function printRange(start, end, label) {
  console.log(`=== ${label} (Lines ${start} to ${end}) ===`);
  console.log(pfLines.slice(start - 1, end).join('\n'));
}

printRange(7205, 7225, 'canActivateTestMode return');
printRange(7385, 7445, 'showPreviewTestModeAlert');
printRange(7690, 7795, 'showPreviewTestModal & confirm modals');
