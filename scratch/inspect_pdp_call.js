const fs = require('fs');
const code = fs.readFileSync('js/pdp.js', 'utf8');

const lines = code.split('\n');
console.log('=== pdp.js lines 810-845 ===');
for (let i = 810; i < 845; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

