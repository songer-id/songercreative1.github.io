const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

console.log('Lines 6841 to 6875:');
console.log(lines.slice(6840, 6874).join('\n'));
