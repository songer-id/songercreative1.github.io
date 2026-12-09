const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(12870, 13020).join('\n'));
