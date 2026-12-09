const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

const sIdx = code.indexOf('if (primaryState.max_order_type === \'per_period\') {');
const eIdx = code.indexOf('function bindSinglePerOrderEvents() {', sIdx);

console.log('Single period section len:', eIdx - sIdx);
console.log(code.slice(sIdx, sIdx + 500));
console.log('--- MIDDLE ---');
console.log(code.slice(eIdx - 500, eIdx));

