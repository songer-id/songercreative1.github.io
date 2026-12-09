const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== INSPECTING LINES 7530 - 7580 ===');
for (let i = 7530; i < 7585; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}

console.log('\n=== INSPECTING LINES 3690 - 3720 ===');
for (let i = 3690; i < 3720; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}

console.log('\n=== INSPECTING LINES 17440 - 17460 ===');
for (let i = 17440; i < 17460; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
