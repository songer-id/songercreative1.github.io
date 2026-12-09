const fs = require('fs');
const code = fs.readFileSync('d:/pos-songer-creative/js/product-form.js', 'utf8');

const regex = /bindSinglePeriodEvents/g;
let match;
while ((match = regex.exec(code)) !== null) {
  const lineNum = code.substring(0, match.index).split('\n').length;
  console.log(`Call at line ${lineNum}:`);
  console.log(code.substring(match.index - 50, match.index + 100));
  console.log('---');
}

