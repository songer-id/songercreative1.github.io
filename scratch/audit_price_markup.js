const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== SEARCHING EXACT PRICE MARKUP IN PREVIEWS ===\n');

lines.forEach((l, i) => {
  if (l.includes('formatRupiah') && (l.includes('price') || l.includes('Price') || l.includes('displayPrice') || l.includes('strikePrice') || l.includes('effPrice'))) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
