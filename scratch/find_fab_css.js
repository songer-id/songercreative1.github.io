const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('btn-fab-live-preview')) {
    console.log(`L${i+1}: ${l}`);
  }
});
