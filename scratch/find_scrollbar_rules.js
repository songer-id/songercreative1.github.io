const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

css.split('\n').forEach((l, i) => {
  if (l.includes('scrollbar') || l.includes('::-webkit-scrollbar')) {
    console.log(`CSS L${i+1}: ${l}`);
  }
});
