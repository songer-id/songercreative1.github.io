const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

for (let i = 11405; i < 12705; i++) {
  const l = lines[i];
  if (l.includes('accentColor')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
}
