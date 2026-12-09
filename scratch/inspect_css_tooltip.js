const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

console.log(lines.slice(3770, 3800).join('\n'));
