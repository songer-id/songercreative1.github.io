const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');
const accs = [];
lines.forEach((l, i) => {
  if (l.toLowerCase().includes('accordion')) {
    accs.push(`${i + 1}: ${l.trim().slice(0, 120)}`);
  }
});
console.log(accs.slice(100).join('\n'));
