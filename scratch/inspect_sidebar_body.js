const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 3715; i < 3780; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
