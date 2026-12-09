const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

for (let i = 0; i < 35; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
