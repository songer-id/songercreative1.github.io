const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');
for (let i = 1867; i < 1904; i++) {
  console.log(`L${i+1}: ${JSON.stringify(lines[i])}`);
}
