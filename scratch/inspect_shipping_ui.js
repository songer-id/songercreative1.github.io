const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /<input[^>]+type="checkbox"[^>]*>/g;
let match;
const classes = new Set();
while ((match = regex.exec(content)) !== null) {
  const cl = match[0].match(/class="([^"]+)"/);
  if (cl) classes.add(cl[1]);
}
console.log('Unique checkbox class patterns:');
for (const c of classes) {
  console.log('-', c);
}
