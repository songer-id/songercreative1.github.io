const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Search for strings containing 'Uji Coba' or 'Simulasi' or 'Detail' in preview context
const lines = pf.split('\n');
lines.forEach((l, idx) => {
  if (/uji coba/i.test(l) || /simulasi/i.test(l)) {
    console.log(`${idx + 1}: ${l.trim().slice(0, 120)}`);
  }
});
