const fs = require('fs');
const code = fs.readFileSync('js/variation-engine.js', 'utf8');

const lines = code.split('\n');
console.log('=== VariationEngine.getValidatedPricingSnapshot (lines 430-530) ===');
for (let i = 429; i < 530 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

