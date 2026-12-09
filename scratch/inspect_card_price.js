const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const fn1 = pf.indexOf('function updateProductCardLivePreview');
console.log('updateProductCardLivePreview at:', fn1);

// Look for price inside updateProductCardLivePreview
const fn1Chunk = pf.substring(fn1, fn1 + 10000);
const lines = fn1Chunk.split('\n');
lines.forEach((l, i) => {
  if (l.includes('Rp') || l.includes('price') || l.includes('harga') || l.includes('Harga')) {
    console.log(`Card Preview: ${l.trim()}`);
  }
});
