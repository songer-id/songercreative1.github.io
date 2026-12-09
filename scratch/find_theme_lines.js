const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
  if (l.includes('primary_color') || l.includes('--color-primary')) {
    console.log(`L${i+1}: ${l.trim().slice(0, 120)}`);
  }
});
