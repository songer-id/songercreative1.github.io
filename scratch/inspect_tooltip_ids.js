const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

['btn-tooltip-affiliate', 'btn-tooltip-min-qty', 'btn-tooltip-min-order', 'tooltip-popover-affiliate', 'tooltip-popover-min-qty', 'tooltip-popover-min-order'].forEach(id => {
  let pos = 0;
  console.log('=== ' + id + ' ===');
  while ((pos = pf.indexOf(id, pos)) !== -1) {
    const lineNo = pf.substring(0, pos).split('\n').length;
    console.log(`Line ${lineNo}: ${pf.split('\n')[lineNo - 1].trim()}`);
    pos += id.length;
  }
});
