const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== TOOLTIP SYSTEM AUDIT ===\n');

lines.forEach((l, i) => {
  if (l.includes('tooltip') || l.includes('sc-floating-tooltip') || l.includes('btn-help-popover')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
