const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

for (let i = 240; i < 265; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
