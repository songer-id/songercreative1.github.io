const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 12050; i < 12250; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
