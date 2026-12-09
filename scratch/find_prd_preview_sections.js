const fs = require('fs');
const prd = fs.readFileSync('docs/PRD_PRODUCT_MASTER.md', 'utf8');

prd.split('\n').forEach((l, i) => {
  if (l.includes('Live Preview') || l.includes('Two-Way Dual Dock') || l.includes('Task 2.2') || l.includes('Simulasi Diskon')) {
    console.log(`L${i+1}: ${l}`);
  }
});
