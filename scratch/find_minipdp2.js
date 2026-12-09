const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((l, i) => {
  if (l.includes('renderMiniPDP') || l.includes('function renderMiniPDP') || l.includes('function renderDetail') || l.includes('mini-pdp-card')) {
    console.log(`L${i+1}: ${l.slice(0, 100)}`);
  }
});
