const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /btn-slot-add-photo/g;
let m;
while ((m = regex.exec(pf)) !== null) {
  console.log('Match at', m.index);
  console.log(pf.substring(m.index - 50, m.index + 150));
}
