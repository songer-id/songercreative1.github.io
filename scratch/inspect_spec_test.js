const fs = require('fs');
const testPdp = fs.readFileSync('tests/product-preview.spec.js', 'utf8');
const lines = testPdp.split('\n');
lines.forEach((l, i) => {
  if (l.includes('btn-preview-chat-wa') || l.includes('btn-preview-buy-now') || l.includes('btn-preview-add-cart') || l.includes('btn-preview-mode-test')) {
    console.log(`L${i+1}: ${l.trim().slice(0, 120)}`);
  }
});
