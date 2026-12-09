const fs = require('fs');
const code = fs.readFileSync('js/admin-app.js', 'utf8');

const lines = code.split('\n');
console.log('=== admin-app.js lines 1700-1750 (addFixedItemToCart) ===');
for (let i = 1699; i < 1750 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

console.log('=== admin-app.js lines 1985-2035 (renderPosCartItems) ===');
for (let i = 1984; i < 2035 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

