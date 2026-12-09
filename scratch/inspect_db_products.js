const fs = require('fs');
const code = fs.readFileSync('js/db.js', 'utf8');

const lines = code.split('\n');
console.log('=== DB.createProduct & DB.updateProduct in js/db.js ===');
lines.forEach((l, i) => {
  if (l.includes('createProduct') || l.includes('updateProduct')) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});

