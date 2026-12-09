const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('checkbox') || lines[i].includes('toggle')) {
    if (lines[i].includes('is-cod') || lines[i].includes('shipping') || lines[i].includes('courier')) {
      console.log(i + 1, lines[i]);
    }
  }
}
