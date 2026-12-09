const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 12260; i < 12435; i++) {
  if (lines[i].includes('Price') || lines[i].includes('price') || lines[i].includes('Rp') || lines[i].includes('effFinalPrice')) {
    console.log(`${i+1}: ${lines[i]}`);
  }
}
