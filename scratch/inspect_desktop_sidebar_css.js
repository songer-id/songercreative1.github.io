const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

const lines = css.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('desktop-preview-sidebar') && (l.includes('margin') || l.includes('padding') || l.includes('width') || l.includes('right'))) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
