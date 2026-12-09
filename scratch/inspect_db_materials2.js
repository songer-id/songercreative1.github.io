const fs = require('fs');
const code = fs.readFileSync('js/db.js', 'utf8');

const lines = code.split('\n');
console.log('=== js/db.js Lines 2860-2915 ===');
for (let i = 2860; i < 2915 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

