const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

console.log('--- DESKTOP TEXT INFO ACCORDION (lines 4390-4490) ---');
console.log(lines.slice(4390, 4490).join('\n'));
