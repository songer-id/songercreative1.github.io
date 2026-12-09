const fs = require('fs');
let css = fs.readFileSync('css/admin.css', 'utf8');
const isCrlf = css.includes('\r\n');
const eol = isCrlf ? '\r\n' : '\n';
css = css.replace(/[\r\n]+$/, '') + eol;
fs.writeFileSync('css/admin.css', css, 'utf8');
console.log('Fixed EOF newline in css/admin.css');
