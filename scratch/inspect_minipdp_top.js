const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 12750; i < 12800; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
