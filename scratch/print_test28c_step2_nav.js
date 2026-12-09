const fs = require('fs');
const content = fs.readFileSync('scratch/test_task28c_exhaustive.js', 'utf8');
const lines = content.split('\n');

console.log(lines.slice(50, 75).join('\n'));
