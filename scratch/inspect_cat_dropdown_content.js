const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

let start = -1;
lines.forEach((l, idx) => {
  if (l.includes('function renderCategoryDropdownContent(')) {
    start = idx;
  }
});
console.log('renderCategoryDropdownContent starts at line', start + 1);
if (start !== -1) {
  console.log(lines.slice(start, start + 30).join('\n'));
}
