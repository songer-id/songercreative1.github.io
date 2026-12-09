const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

lines.forEach((l, i) => {
  if (l.includes('z-index')) {
    console.log(`line ${i + 1}: ${l.trim()}`);
  }
});
