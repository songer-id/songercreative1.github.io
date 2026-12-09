const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const adminHtml = fs.readFileSync('admin.html', 'utf8');
const adminCss = fs.readFileSync('css/admin.css', 'utf8');

console.log('=== PREVIEW HEADERS IN HTML & JS ===');
// Search for preview headers
const searchTerms = ['preview', 'kartu produk', 'detail produk', 'desktop-preview-sidebar', 'simulasi'];
searchTerms.forEach(term => {
  console.log(`\n--- Term: ${term} ---`);
  adminHtml.split('\n').forEach((line, idx) => {
    if (line.toLowerCase().includes(term)) {
      console.log(`HTML L${idx+1}: ${line.trim().slice(0, 120)}`);
    }
  });
});

console.log('\n=== PREVIEW HEADERS & SIMULASI IN PRODUCT-FORM.JS ===');
pf.split('\n').forEach((line, idx) => {
  if (line.includes('desktop-preview-sidebar') || line.includes('Preview Kartu') || line.includes('Preview Detail') || line.includes('simulasi-diskon') || line.includes('Simulasi Diskon') || line.includes('simulasiDiskon') || line.includes('renderPreview')) {
    console.log(`PF L${idx+1}: ${line.trim().slice(0, 120)}`);
  }
});
