const fs = require('fs');

const content = fs.readFileSync('tests/product-preview.spec.js', 'utf8');
console.log(content.split('\n').slice(100, 140).join('\n'));
