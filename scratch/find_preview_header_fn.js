const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((line, idx) => {
  if (line.includes('getPreviewHeaderHtml') || line.includes('desktop-preview-header-content') || line.includes('mobile-preview-header-content')) {
    console.log(`L${idx+1}: ${line}`);
  }
});
