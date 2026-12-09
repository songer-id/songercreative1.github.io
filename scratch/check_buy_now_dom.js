const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');

const matches = [];
const lines = pf.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('btn-preview-buy-now')) {
    matches.push(`Line ${idx + 1}: ${l.trim()}`);
  }
});
console.log('btn-preview-buy-now occurrences:', matches);
