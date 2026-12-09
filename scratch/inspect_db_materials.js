const fs = require('fs');
const code = fs.readFileSync('js/db.js', 'utf8');

const lines = code.split('\n');
console.log('=== js/db.js Lines 2790-2860 ===');
for (let i = 2790; i < 2860 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

