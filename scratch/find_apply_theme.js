const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');

app.split('\n').forEach((l, i) => {
  if (l.includes('function applyTheme') || l.includes('applyTheme =') || l.includes('applyTheme:')) {
    console.log(`L${i+1}: ${l}`);
  }
});
