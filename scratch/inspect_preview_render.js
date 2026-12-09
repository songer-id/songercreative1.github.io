const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

console.log('=== SEARCH updateProductCardLivePreview ===');
pf.split('\n').forEach((l, i) => {
  if (l.includes('function updateProductCardLivePreview') || l.includes('function renderDetailPreview') || l.includes('function updateDetailPreview') || l.includes('renderPDPPreview') || l.includes('renderProductDetailPreview')) {
    console.log(`L${i+1}: ${l}`);
  }
});

console.log('=== SEARCH Price in Preview ===');
pf.split('\n').forEach((l, i) => {
  if (l.includes('card-live-preview-box') || l.includes('preview-pdp') || l.includes('mobile-card-preview-container') || l.includes('preview-price')) {
    if (l.includes('innerHTML') || l.includes('class=') || l.includes('price')) {
      console.log(`L${i+1}: ${l.slice(0, 120)}`);
    }
  }
});
