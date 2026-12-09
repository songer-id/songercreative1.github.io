const fs = require('fs');
const test22 = fs.readFileSync('scratch/test_task22_exhaustive.js', 'utf8');
const lines = test22.split('\n');

for (let i = 95; i < 150; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
