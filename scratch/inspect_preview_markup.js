const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 3690 - 3760 (Desktop Preview Header & Top Controls) ===');
for (let i = 3690; i < 3760; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

console.log('\n=== Lines 4270 - 4330 (Mobile Preview Header & Top Controls) ===');
for (let i = 4270; i < 4330; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
