const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
console.log('CRLF count:', (content.match(/\r\n/g) || []).length);
console.log('LF count:', (content.match(/[^\r]\n/g) || []).length);
