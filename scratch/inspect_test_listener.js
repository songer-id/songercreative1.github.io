const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 32410; i < 32460; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
