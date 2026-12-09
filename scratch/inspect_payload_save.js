const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

const lines = code.split('\n');
console.log('=== handleFormSubmit (Lines 34180 - 34260) ===');
for (let i = 34180; i < 34260 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

