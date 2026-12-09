const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /id="[a-z0-9-]+popover"/g;
const popovers = pf.match(regex);
console.log('Popovers found:', popovers);
