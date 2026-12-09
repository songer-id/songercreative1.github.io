const fs = require('fs');
const test23 = fs.readFileSync('scratch/test_task23_exhaustive.js', 'utf8');
const lines = test23.split('\n');
lines.forEach((l, i) => {
  if (l.includes('navigateToStep(2)')) {
    console.log(`L${i+1}: ${l}`);
  }
});
