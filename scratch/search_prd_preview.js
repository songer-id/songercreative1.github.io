const fs = require('fs');
const prd = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8');

prd.split('\n').forEach((l, idx) => {
  if (l.toLowerCase().includes('preview') || l.toLowerCase().includes('pratinjau')) {
    console.log(`L${idx+1}: ${l.trim().slice(0, 100)}`);
  }
});
