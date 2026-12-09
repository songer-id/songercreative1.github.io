const fs = require('fs');
const prdLines = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8').split('\n');

console.log(prdLines.slice(490, 560).join('\n'));
