const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');
const lines = code.split('\n');
['desktop-preview-sidebar', 'btn-toggle-preview-sidebar', 'btn-expand-preview-sidebar', 'btn-subnav-toggle-preview', 'setSidebarState'].forEach(term => {
  console.log('=== ' + term + ' ===');
  lines.forEach((l, idx) => {
    if (l.includes(term)) console.log((idx+1) + ': ' + l.trim());
  });
});
