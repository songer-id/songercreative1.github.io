const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const matches = pf.match(/id=['"][^'"]*select[^'"]*['"]/gi);
console.log(matches ? [...new Set(matches)] : []);
