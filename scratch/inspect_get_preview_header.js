const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 7455; i < 7565; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
