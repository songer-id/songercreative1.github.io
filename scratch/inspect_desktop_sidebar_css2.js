const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

const lines = css.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('desktop-preview-sidebar')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
