const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

console.log('--- Lines 2145-2175 ---');
console.log(lines.slice(2144, 2175).join('\n'));
