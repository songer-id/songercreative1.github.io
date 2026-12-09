const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((line, idx) => {
  if (line.includes('sidebar-preview-title') || line.includes('mobile-preview-title')) {
    console.log(`L${idx+1}: ${line}`);
  }
});
