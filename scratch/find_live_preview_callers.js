const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

const callers = [];
pfLines.forEach((l, idx) => {
  if (l.includes('updateProductCardLivePreview(')) {
    callers.push(`${idx + 1}: ${l.trim()}`);
  }
});
console.log('Total updateProductCardLivePreview callers:', callers.length);
console.log(callers.slice(0, 30));
