const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 20; i < 50; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
