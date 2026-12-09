const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = lines.length - 80; i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
