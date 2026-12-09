const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== L9340-9360 ===');
for (let i = 9340; i < 9360; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('\n=== L10395-10415 ===');
for (let i = 10395; i < 10415; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('\n=== L11970-11990 ===');
for (let i = 11970; i < 11990; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('\n=== L34010-34045 ===');
for (let i = 34010; i < 34045; i++) console.log(`${i+1}: ${lines[i]}`);
