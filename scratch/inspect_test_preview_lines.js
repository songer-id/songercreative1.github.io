const fs = require('fs');
const testFile = fs.readFileSync('tests/product-preview.spec.js', 'utf8');
const lines = testFile.split('\n');

for (let i = 60; i < 95; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
