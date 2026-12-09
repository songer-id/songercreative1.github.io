const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

lines.forEach((l, i) => {
  if (l.includes('getPreviewHeaderHtml') || l.includes('Preview Kartu') || l.includes('Preview Detail') || l.includes('Desain Kartu') || l.includes('Uji Coba')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});
