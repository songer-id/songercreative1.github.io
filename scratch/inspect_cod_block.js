const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const idx = content.indexOf('maupun ek');
console.log(content.substring(idx, idx + 400));
