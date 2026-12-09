const fs = require('fs');
const prd = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8');

const lines = prd.split('\n');
lines.forEach((l, idx) => {
  if (l.toLowerCase().includes('modal') && (l.toLowerCase().includes('detail') || l.toLowerCase().includes('uji coba') || l.toLowerCase().includes('simulasi'))) {
    console.log(`${idx + 1}: ${l.trim().slice(0, 100)}`);
  }
});
