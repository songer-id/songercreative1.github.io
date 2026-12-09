const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('--color-primary') && (l.includes('hover') || l.includes('rgba') || l.includes('subtle'))) {
    console.log(`L${idx+1}: ${l.trim().slice(0, 120)}`);
  }
});
