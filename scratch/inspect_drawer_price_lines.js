const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 9580; i < 9750; i++) {
  if (lines[i].includes('drawer-header-price')) {
    console.log(`L${i+1}: ${lines[i]}`);
  }
}
