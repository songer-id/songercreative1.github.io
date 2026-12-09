const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 7532; i < 7578; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
