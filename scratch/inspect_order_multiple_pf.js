const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

const lines = code.split('\n');
console.log('=== Order Multiple in product-form.js ===');
lines.forEach((l, i) => {
  if (l.includes('order_multiple') || l.includes('order-multiple') || l.includes('order_multiples_by_variant')) {
    if (l.includes('function ') || l.includes('const ') || l.includes('primaryState.order_multiple')) {
      console.log(`L${i+1}: ${l.trim()}`);
    }
  }
});

