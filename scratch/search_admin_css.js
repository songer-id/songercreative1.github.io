const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');
['desktop-preview-sidebar', 'btn-expand-preview-sidebar', 'btn-subnav-toggle-preview', 'btn-toggle-preview-sidebar', 'translate-x-full'].forEach(term => {
  console.log('=== ' + term + ' ===');
  lines.forEach((l, idx) => {
    if (l.includes(term)) console.log((idx+1) + ': ' + l.trim());
  });
});
