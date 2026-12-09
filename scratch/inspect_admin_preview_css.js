const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

[834, 1687, 2750].forEach(ln => {
  console.log(`=== Around line ${ln} in css/admin.css ===`);
  for (let i = Math.max(0, ln - 10); i < Math.min(lines.length, ln + 25); i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
});
