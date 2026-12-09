const fs = require('fs');
const code = fs.readFileSync('js/buyer-store.js', 'utf8');

const lines = code.split('\n');
console.log('=== buyer-store.js lines 4610-4660 (handleSmartAddToCart) ===');
for (let i = 4610; i < 4660; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

