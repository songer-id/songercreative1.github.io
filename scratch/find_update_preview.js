const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

lines.forEach((l, i) => {
  if (l.includes('function updateProductCardLivePreview')) {
    console.log(`updateProductCardLivePreview is at line ${i + 1}`);
  }
});
