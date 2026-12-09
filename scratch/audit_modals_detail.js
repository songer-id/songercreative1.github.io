const fs = require('fs');

console.log('=== ADMIN.HTML MODALS ===');
const html = fs.readFileSync('admin.html', 'utf8');
const htmlLines = html.split('\n');
htmlLines.forEach((l, idx) => {
  if (l.includes('id="modal-')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});

console.log('\n=== PRODUCT-FORM.JS MODALS & DIALOGS ===');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');
pfLines.forEach((l, idx) => {
  if (l.includes('modal') || l.includes('Modal')) {
    if (l.includes('function ') || l.includes('id=') || l.includes('class=')) {
      if (l.length < 120) {
        // console.log(`${idx + 1}: ${l.trim()}`);
      }
    }
  }
});
