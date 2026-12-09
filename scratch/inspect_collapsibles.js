const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /(?:toggle|collapse|accordion|expand)[a-zA-Z0-9_]*/gi;
const matches = new Set();
let m;
while ((m = regex.exec(content)) !== null) {
  matches.add(m[0]);
}
console.log('Matches:', Array.from(matches));
