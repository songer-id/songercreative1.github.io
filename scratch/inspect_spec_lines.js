const fs = require('fs');
const testPdp = fs.readFileSync('tests/product-preview.spec.js', 'utf8');
const lines = testPdp.split('\n');
for (let i = 215; i < 235; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
