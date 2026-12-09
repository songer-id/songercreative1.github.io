const fs = require('fs');
const test23 = fs.readFileSync('scratch/test_task23_exhaustive.js', 'utf8');
console.log(test23.slice(0, 500));
