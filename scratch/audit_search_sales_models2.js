const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(13020, 13180).join('\n'));
