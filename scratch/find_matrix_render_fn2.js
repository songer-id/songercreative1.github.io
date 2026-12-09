const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

for (let i = 24600; i < 24820; i++) {
  if (lines[i].includes('function ')) {
    console.log((i + 1) + ': ' + lines[i].trim());
  }
}
