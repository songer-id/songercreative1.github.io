const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 11405; i < 12500; i++) {
  const l = lines[i];
  if (l.includes('renderCardVariant') || l.includes('price') || l.includes('Price') || l.includes('formatCurrency') || l.includes('Rp') || l.includes('text-red') || l.includes('text-emerald')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
}
