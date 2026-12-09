const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const targets = [
  'select-prod-condition',
  'select-warranty-unit',
  'select-warranty-type',
  'input-warranty-duration',
  'container-warranty-duration',
  'container-warranty-type',
  'input-product-brand',
  'input-product-origin'
];

targets.forEach(t => {
  console.log('=== Target: ' + t + ' ===');
  let idx = 0;
  while ((idx = pf.indexOf(t, idx)) !== -1) {
    const lineNo = pf.substring(0, idx).split('\n').length;
    const line = pf.split('\n')[lineNo - 1];
    console.log('Line ' + lineNo + ': ' + line.trim());
    idx += t.length;
  }
});
