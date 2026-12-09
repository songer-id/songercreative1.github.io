const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

const checkIndices = [17420, 17670, 17990, 18260, 18430, 18700];
checkIndices.forEach(idx => {
  console.log(`=== AROUND LINE ${idx} ===`);
  for (let i = Math.max(0, idx - 5); i < Math.min(lines.length, idx + 15); i++) {
    console.log((i + 1) + ': ' + lines[i]);
  }
});
