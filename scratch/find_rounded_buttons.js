const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== BUTTONS WITH rounded-full IN product-form.js ===');
lines.forEach((l, idx) => {
  if (l.includes('<button') && (l.includes('rounded-full') || l.includes('rounded-'))) {
    if (l.match(/preview|pratinjau|uji|coba|kartu|edit|tab/i)) {
      console.log(`L${idx+1}: ${l.trim().slice(0, 140)}`);
    }
  }
});
