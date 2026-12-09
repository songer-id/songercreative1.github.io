const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((l, i) => {
  if (l.includes('mini-pdp') || l.includes('renderPDP') || l.includes('Detail Produk') || l.includes('currentStep === 2')) {
    if (l.includes('function') || l.includes('const') || l.includes('let') || l.includes('return')) {
      console.log(`L${i+1}: ${l.slice(0, 100)}`);
    }
  }
});
