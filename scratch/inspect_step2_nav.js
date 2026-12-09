const fs = require('fs');
const test23 = fs.readFileSync('scratch/test_task23_exhaustive.js', 'utf8');
const lines = test23.split('\n');
for (let i = 35; i < 70; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
