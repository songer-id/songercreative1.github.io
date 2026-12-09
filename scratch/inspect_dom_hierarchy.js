const fs = require('fs');
const indexHtml = fs.readFileSync('index.html', 'utf8');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

console.log('=== DOM HIERARCHY AUDIT ===\n');

// Find main layout containers in index.html
const indexLines = indexHtml.split('\n');
indexLines.forEach((l, i) => {
  if (l.includes('id="app"') || l.includes('id="admin-') || l.includes('id="sidebar"') || l.includes('id="main-content"') || l.includes('id="view-product-form"')) {
    console.log(`index.html:${i + 1}: ${l.trim()}`);
  }
});
