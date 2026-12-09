const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

console.log('=== LINES 1865 - 1905 ===');
for (let i = 1865; i < 1905; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}

console.log('\n=== LINES 3740 - 3760 ===');
for (let i = 3740; i < 3760; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
