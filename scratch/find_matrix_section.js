const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('combination-matrix-section')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
