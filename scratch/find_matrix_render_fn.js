const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

for (let i = 24800; i < 24915; i++) {
  if (lines[i].includes('function ') || lines[i].includes('return `')) {
    console.log((i + 1) + ': ' + lines[i].trim());
  }
}
