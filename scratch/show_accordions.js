const fs = require('fs');
const lines = fs.readFileSync('js/product-form.js', 'utf8').split(/\r?\n/);

console.log('=== Desktop lines 4005 to 4088 ===');
for (let i = 4004; i < 4088; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

console.log('=== Mobile lines 4445 to 4525 ===');
for (let i = 4444; i < 4525; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
