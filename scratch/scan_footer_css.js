const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

const lines = css.split('\n');
lines.forEach((line, i) => {
  if (line.includes('step1-footer-actions') || line.includes('step2-footer-actions') || line.includes('product-form-footer-actions')) {
    console.log(`Line ${i + 1}: ${line.trim()}`);
  }
});
