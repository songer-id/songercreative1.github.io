const fs = require('fs');
const lines = fs.readFileSync('js/product-form.js', 'utf8').split(/\r?\n/);
for (let i = 12384; i < 12450; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
