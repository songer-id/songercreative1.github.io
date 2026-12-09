const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const adminHtml = fs.readFileSync('admin.html', 'utf8');
const adminCss = fs.readFileSync('css/admin.css', 'utf8');

console.log('--- 1. Searching for Preview Detail CTA (WhatsApp, Keranjang, Beli Sekarang) in product-form.js ---');
const ctaMatches = [];
const lines = pf.split('\n');
lines.forEach((l, idx) => {
  if (l.match(/whatsapp|keranjang|beli sekarang|add to cart|buy now/i)) {
    ctaMatches.push({ line: idx + 1, text: l.trim().slice(0, 100) });
  }
});
console.log('CTA matches count:', ctaMatches.length);
ctaMatches.slice(0, 15).forEach(m => console.log(`L${m.line}: ${m.text}`));

console.log('\n--- 2. Searching for Pratinjau, Edit Kartu, Uji Coba ---');
const buttonTerms = ['pratinjau', 'edit kartu', 'uji coba'];
buttonTerms.forEach(term => {
  lines.forEach((l, idx) => {
    if (l.toLowerCase().includes(term)) {
      console.log(`[PF] L${idx + 1}: ${l.trim().slice(0, 120)}`);
    }
  });
  const htmlLines = adminHtml.split('\n');
  htmlLines.forEach((l, idx) => {
    if (l.toLowerCase().includes(term)) {
      console.log(`[HTML] L${idx + 1}: ${l.trim().slice(0, 120)}`);
    }
  });
});

console.log('\n--- 3. Searching for Task 2 buttons: #btn-step-1-cancel, #btn-step-2-prev, #btn-save-draft ---');
['btn-step-1-cancel', 'btn-step-2-prev', 'btn-save-draft'].forEach(id => {
  const htmlLines = adminHtml.split('\n');
  htmlLines.forEach((l, idx) => {
    if (l.includes(id)) {
      console.log(`[HTML] L${idx + 1}: ${l.trim()}`);
    }
  });
  lines.forEach((l, idx) => {
    if (l.includes(id)) {
      console.log(`[PF] L${idx + 1}: ${l.trim()}`);
    }
  });
});
