const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

// search for functions that render step 2 or cards
const matches = [];
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('renderStep2') || l.includes('card-basic-info') || l.includes('card-variasi-1') || l.includes('step2-subnav')) {
    matches.push((idx + 1) + ': ' + l.trim().substring(0, 120));
  }
});
console.log(matches.slice(0, 30).join('\n'));
