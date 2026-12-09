const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

console.log('=== STEP 1 CARD 1 & CARD 2 HTML STRUCTURE (renderStep1Content) ===');
console.log(lines.slice(3760, 3935).join('\n'));
