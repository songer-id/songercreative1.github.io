const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

for (let i = 1835; i < 1875; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
