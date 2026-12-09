const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

const lineNumbers = [15152, 15172, 34954, 34964, 35810, 35838];

lineNumbers.forEach(ln => {
  console.log(`=== AROUND LINE ${ln} ===`);
  const start = Math.max(0, ln - 5);
  const end = Math.min(lines.length, ln + 15);
  for (let i = start; i < end; i++) {
    console.log((i + 1) + ': ' + lines[i]);
  }
});
