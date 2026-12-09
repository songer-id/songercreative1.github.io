const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

const startIdx = content.indexOf('function bindModalPeriodEvents()');
const slice = content.slice(startIdx + 2500, startIdx + 4500);
console.log(slice);

