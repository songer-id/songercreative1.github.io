const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

console.log('=== PREVIEW DRAWER AUDIT IN product-form.js ===\n');

lines.forEach((l, i) => {
  if (l.includes('btn-expand-preview-sidebar') || l.includes('btn-subnav-toggle-preview') || l.includes('desktop-preview-sidebar') || l.includes('isLivePreviewOpen') || l.includes('setSidebarState(')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
