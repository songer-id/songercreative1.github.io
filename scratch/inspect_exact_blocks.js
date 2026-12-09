const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== L3710 - L3730 ===');
for (let i = 3708; i < 3730; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('=== L4275 - L4295 ===');
for (let i = 4273; i < 4295; i++) console.log(`${i+1}: ${lines[i]}`);
