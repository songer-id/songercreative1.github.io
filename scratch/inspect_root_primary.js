const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 12435; i < 12465; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
