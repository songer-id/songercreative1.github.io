const fs = require('fs');
const code = fs.readFileSync('js/admin-app.js', 'utf8');

const lines = code.split('\n');
console.log('=== admin-app.js lines 1660-1700 ===');
for (let i = 1659; i < 1700 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

