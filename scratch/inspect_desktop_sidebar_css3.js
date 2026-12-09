const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

console.log(lines.slice(835, 875).join('\n'));
