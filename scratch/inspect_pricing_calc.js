const fs = require('fs');
const code = fs.readFileSync('js/pricing-calculator.js', 'utf8');

const lines = code.split('\n');
console.log('=== PRICING CALCULATOR OVERVIEW ===');
lines.forEach((l, i) => {
  if (l.includes('material') || l.includes('wholesale') || l.includes('finishing') || l.includes('variation')) {
    if (l.includes('const ') || l.includes('let ') || l.includes('if (') || l.includes('function ')) {
      console.log(`L${i+1}: ${l.trim()}`);
    }
  }
});

