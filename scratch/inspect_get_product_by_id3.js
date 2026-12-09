const fs = require('fs');
const code = fs.readFileSync('js/db.js', 'utf8');

const idx = code.indexOf('getProductById(');
console.log(code.slice(idx + 1800, idx + 2600));

