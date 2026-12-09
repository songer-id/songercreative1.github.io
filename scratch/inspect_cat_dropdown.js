const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

let start = -1;
lines.forEach((l, idx) => {
  if (l.includes('function renderCategoryDropdownHtml(')) {
    start = idx;
  }
});
console.log('renderCategoryDropdownHtml starts at line', start + 1);
if (start !== -1) {
  console.log(lines.slice(start, start + 35).join('\n'));
}
