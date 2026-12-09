const fs = require('fs');
const code = fs.readFileSync('js/pricing-calculator.js', 'utf8');

const lines = code.split('\n');
console.log('=== Checking selectedMaterial wholesale in pricing-calculator.js ===');
let found = false;
lines.forEach((l, i) => {
  if (l.includes('wholesale') && (l.includes('material') || l.includes('selectedMaterial') || l.includes('m.') || l.includes('mat'))) {
    console.log(`L${i+1}: ${l.trim()}`);
    found = true;
  }
});
if (!found) {
  console.log('NO occurrences of wholesale on material in pricing-calculator.js!');
}

console.log('\n=== Checking lines 370-405 in pricing-calculator.js ===');
for (let i = 369; i < 405; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}

