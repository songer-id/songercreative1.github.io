const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /id=["']([^"']*(?:step1|prod-|cardmodel|photo|labels|footers|rating|sales|step-1)[^"']*)["']/gi;
let m;
const ids = new Set();
while ((m = regex.exec(pf)) !== null) {
  ids.add(m[1]);
}
console.log('Matching IDs:', Array.from(ids));
