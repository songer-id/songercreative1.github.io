const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

pfLines.forEach((l, idx) => {
  if (l.includes('Silahkan Lengkapi') || l.includes('Simulasi Keranjang') || l.includes('Lengkapi data berikut')) {
    console.log(`Line ${idx + 1}: ${l.trim()}`);
  }
});
