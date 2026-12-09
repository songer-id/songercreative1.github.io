const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

for (let i = lines.length - 40; i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
