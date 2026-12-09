const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

const lines = css.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('step2-cards-container') || l.includes('step2-content-wrapper') || l.includes('product-form-wrapper')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
