const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== FOOTER AUDIT IN product-form.js ===\n');

lines.forEach((l, i) => {
  if (l.includes('btn-step-1-cancel') || l.includes('btn-step-1-next') || l.includes('step2-footer-actions') || l.includes('btn-save-draft') || l.includes('btn-submit-product')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
