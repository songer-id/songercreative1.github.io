const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== Lines 9760-9840 (Drawer Spesifikasi / PDP) ===');
console.log(lines.slice(9760, 9840).join('\n'));

console.log('=== Lines 26890-26935 (Event Binding Step 2) ===');
console.log(lines.slice(26890, 26935).join('\n'));

console.log('=== Lines 35135-35190 (syncStateFromDOM) ===');
console.log(lines.slice(35135, 35190).join('\n'));
