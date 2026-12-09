const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((l, i) => {
  if (l.includes('cfg-simulate-countdown-preview')) {
    console.log(`L${i+1}: ${l}`);
  }
});
