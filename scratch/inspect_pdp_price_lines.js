const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 12500; i < 13100; i++) {
  const l = lines[i];
  if (l.includes('price') || l.includes('Price') || l.includes('Rp') || l.includes('text-red') || l.includes('text-emerald') || l.includes('color-primary') || l.includes('mini-pdp')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
}
