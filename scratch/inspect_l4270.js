const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 4270; i < 4310; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
