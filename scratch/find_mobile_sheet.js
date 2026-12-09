const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

pfLines.forEach((l, idx) => {
  if (l.includes('mobile-preview-sheet') || l.includes('btnCloseMobilePreview') || l.includes('closeMobilePreview')) {
    console.log(`Line ${idx + 1}: ${l}`);
  }
});
