const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('openDesktopPreview') || l.includes('openPreview') || l.includes('desktop-preview-sidebar') || l.includes('btn-dock-toggle-preview') || l.includes('btn-subnav-toggle-preview')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
