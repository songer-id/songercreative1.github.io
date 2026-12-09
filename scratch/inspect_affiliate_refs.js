const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

['select-affiliate-unit', 'input-affiliate-single-value', 'affiliate_commission_unit', 'affiliate_commission_value'].forEach(t => {
  let pos = 0;
  console.log('=== ' + t + ' ===');
  while ((pos = pf.indexOf(t, pos)) !== -1) {
    const lineNo = pf.substring(0, pos).split('\n').length;
    console.log(`Line ${lineNo}: ${pf.split('\n')[lineNo - 1].trim()}`);
    pos += t.length;
  }
});
