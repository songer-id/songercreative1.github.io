const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
const start = 12275;
const end = 12800;
lines.slice(start, end).forEach((l, idx) => {
  if (l.includes('formatSalesCount') || l.includes('sales') || l.includes('terjual') || l.includes('rating') || l.includes('metrics')) {
    console.log(`${start + idx + 1}: ${l}`);
  }
});
