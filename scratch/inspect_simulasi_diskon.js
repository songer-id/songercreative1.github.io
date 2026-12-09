const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== SIMULASI DISKON AUDIT ===\n');

lines.forEach((l, i) => {
  if (l.includes('cfg-simulate-countdown-preview') || l.includes('simulateCountdown') || l.includes('isSimulateDiscount') || l.includes('isSimulatedDiscountActive')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
