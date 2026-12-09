const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

let idx = 0;
while ((idx = code.indexOf('id="input-period-start-date"', idx)) !== -1) {
  console.log('Occurence of id="input-period-start-date" at char:', idx);
  console.log(code.slice(idx - 200, idx + 200));
  idx += 28;
}

