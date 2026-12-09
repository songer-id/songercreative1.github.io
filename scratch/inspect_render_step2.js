const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

let start = -1;
lines.forEach((l, idx) => {
  if (l.includes('function renderStep2Content(')) {
    start = idx;
  }
});
console.log('renderStep2Content starts at line', start + 1);
if (start !== -1) {
  console.log(lines.slice(start, start + 80).join('\n'));
}
