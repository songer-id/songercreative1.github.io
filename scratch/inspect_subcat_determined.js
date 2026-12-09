const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

const lineNumbers = [2427, 2621, 2899, 3236, 16659, 16993, 17120, 17226, 35142, 35982];

lineNumbers.forEach(ln => {
  console.log(`=== AROUND LINE ${ln} ===`);
  const start = Math.max(0, ln - 5);
  const end = Math.min(lines.length, ln + 10);
  for (let i = start; i < end; i++) {
    console.log((i + 1) + ': ' + lines[i]);
  }
});
