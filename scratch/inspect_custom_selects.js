const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

['custom-select-dimension-unit', 'custom-select-dimension-main-component', 'custom-select-size-guide-linked-variation'].forEach(id => {
  const idx = pf.indexOf(id);
  if (idx !== -1) {
    const lineNo = pf.substring(0, idx).split('\n').length;
    console.log('=== ' + id + ' at line ' + lineNo + ' ===');
    console.log(pf.substring(idx - 200, idx + 1000));
  }
});
