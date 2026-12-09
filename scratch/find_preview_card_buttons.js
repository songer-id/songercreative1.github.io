const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const allLines = pf.split('\n');

for (let i = 12000; i < 13200; i++) {
  if (allLines[i].includes('<button') || allLines[i].includes('btn-')) {
    console.log(`L${i+1}: ${allLines[i].trim().slice(0, 140)}`);
  }
}
