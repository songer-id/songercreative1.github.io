const fs = require('fs');
const prd = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8');
const lines = prd.split('\n');

console.log(lines.slice(570, 620).join('\n'));
