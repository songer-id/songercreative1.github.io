const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

const idx = code.indexOf('id="input-period-start-date"');
const fnStart = code.lastIndexOf('function ', idx);
const fnEnd = code.indexOf('function bindSinglePerOrderEvents()', idx);

console.log('fnStart:', fnStart, 'fnEnd:', fnEnd);
console.log('Full single period code:');
console.log(code.slice(fnStart, fnEnd));

