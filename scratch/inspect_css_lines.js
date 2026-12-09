const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

console.log('--- Lines 2080-2160 ---');
console.log(lines.slice(2079, 2160).join('\n'));

console.log('--- Lines 3840-3950 ---');
console.log(lines.slice(3839, 3950).join('\n'));
