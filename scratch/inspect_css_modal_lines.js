const fs = require('fs');

const css = fs.readFileSync('css/admin.css', 'utf8');
const cssLines = css.split('\n');

console.log('=== Lines 2235-2255 ===');
console.log(cssLines.slice(2234, 2255).join('\n'));

console.log('\n=== Lines 1655-1675 ===');
console.log(cssLines.slice(1654, 1675).join('\n'));
