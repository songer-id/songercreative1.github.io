const fs = require('fs');
const prd = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8');
const lines = prd.split('\n');

for (let i = 720; i < 770; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
