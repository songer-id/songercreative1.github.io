const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

css.split('\n').forEach((l, i) => {
  if (l.includes('mini-pdp') || l.includes('preview-price') || l.includes('card-live-preview-box') || l.includes('drawer-header-price')) {
    console.log(`CSS L${i+1}: ${l}`);
  }
});
