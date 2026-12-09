const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('step2-footer-actions') || l.includes('product-form-footer-actions')) {
    console.log(`L${i+1}: ${l}`);
  }
});
