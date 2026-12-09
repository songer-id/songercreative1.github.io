const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /(?:validateStep1|checkStep1|s1Errors|addS1Error)/g;
let m;
while ((m = regex.exec(pf)) !== null) {
  console.log('Match at', m.index, pf.substring(m.index - 50, m.index + 150));
}
