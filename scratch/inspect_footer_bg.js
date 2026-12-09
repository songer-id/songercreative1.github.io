const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

for (let i = 1770; i < 1800; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
