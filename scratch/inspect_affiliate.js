const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const targets = [
  'Komisi Afiliasi',
  'Minimal Jumlah Pesanan',
  'Min. Nilai Pesanan',
  'renderAffiliateCommissionSection',
  'bindAffiliateCommissionEvents',
  'affiliate_commission'
];

targets.forEach(t => {
  console.log('=== Target: ' + t + ' ===');
  let pos = 0;
  let count = 0;
  while ((pos = pf.indexOf(t, pos)) !== -1 && count < 10) {
    const lineNo = pf.substring(0, pos).split('\n').length;
    console.log(`Line ${lineNo}: ${pf.split('\n')[lineNo - 1].trim()}`);
    pos += t.length;
    count++;
  }
});
