const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const mIdx = pf.indexOf('const miniPdpHtml = `');
console.log(pf.slice(mIdx, mIdx + 1000));
