const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split(/\r?\n/);
lines.forEach((l, i) => {
  if (i > 12830 && i < 13600) {
    if (l.includes("variant === 'C'") || l.includes('hasFooter1') || l.includes('previewF1Text') || l.includes('effFooterBgColor')) {
      console.log((i+1) + ': ' + l.trim().slice(0, 100));
    }
  }
});
