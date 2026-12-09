const fs = require('fs');
const code = fs.readFileSync('js/pdp.js', 'utf8');

const lines = code.split('\n');
console.log('=== pdp.js calculation lines 840-910 ===');
for (let i = 840; i < 910; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

