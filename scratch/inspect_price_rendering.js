const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== PREVIEW PRICE RENDERING AUDIT ===\n');

lines.forEach((l, i) => {
  if (l.includes('card-price') || l.includes('pdp-price') || l.includes('text-red-') || l.includes('text-emerald-') || l.includes('color-primary') && l.includes('price')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
