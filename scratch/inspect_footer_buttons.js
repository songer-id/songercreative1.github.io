const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== STEP 1 FOOTER (LINES 3670 - 3690) ===');
for (let i = 3670; i < 3690; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}

console.log('\n=== STEP 2 FOOTER (LINES 18870 - 18900) ===');
for (let i = 18870; i < 18900; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
