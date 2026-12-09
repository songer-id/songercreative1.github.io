const fs = require('fs');
const pfLines = fs.readFileSync('js/product-form.js', 'utf8').split('\n');

pfLines.forEach((l, idx) => {
  if (l.includes('preview-scoped-modal-root')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
