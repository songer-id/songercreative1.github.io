const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

const lines = code.split('\n');
console.log('=== handleFormSubmit (Lines 34000 - 34180) ===');
for (let i = 33999; i < 34180 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

