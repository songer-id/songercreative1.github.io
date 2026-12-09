const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

console.log('=== DESKTOP CARD CUSTOMIZATION SECTION (lines 4363-4500) ===');
for (let i = 4362; i < 4500; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
