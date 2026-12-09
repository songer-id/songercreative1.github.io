const fs = require('fs');
const code = fs.readFileSync('js/buyer-store.js', 'utf8');

const lines = code.split('\n');
console.log('=== buyer-store.js lines 4775-4850 (renderCartDrawerContent) ===');
for (let i = 4774; i < 4850 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

console.log('=== buyer-store.js lines 4895-4950 (checkoutWhatsAppCart) ===');
for (let i = 4894; i < 4950 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

