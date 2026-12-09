const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

lines.forEach((l, idx) => {
  if (l.match(/kartu/i) && l.match(/button|<button|btn|class=/i)) {
    console.log(`L${idx+1}: ${l.trim().slice(0, 140)}`);
  }
});
