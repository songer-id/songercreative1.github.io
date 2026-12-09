const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

const idx = code.indexOf('id="modal-input-period-start-date"');
const fnStart = code.lastIndexOf('function renderModalScopeContent()', idx);
const fnEnd = code.indexOf('function renderModalMaxOrderBody()', idx);

console.log('Modal period code len:', fnEnd - fnStart);
console.log(code.slice(fnStart, fnEnd));

