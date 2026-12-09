const fs = require('fs');
const content = fs.readFileSync('scratch/test_task210c5b_min_order.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(80, 130).join('\n'));
