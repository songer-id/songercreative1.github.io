const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

let start = -1;
lines.forEach((l, idx) => {
  if (l.includes('id="card-step2-info"')) {
    start = idx;
  }
});
console.log('card-step2-info starts at line', start + 1);
if (start !== -1) {
  console.log(lines.slice(start, start + 60).join('\n'));
}
