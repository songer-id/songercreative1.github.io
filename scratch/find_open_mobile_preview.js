const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('openMobilePreview')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
