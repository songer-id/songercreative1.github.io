const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const html = fs.readFileSync('admin.html', 'utf8');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

console.log('=== Z-INDEX AUDIT ===\n');

function extractZ(src, name) {
  const lines = src.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('z-index') || /z-\[?\d+\]?/.test(l)) {
      if (l.includes('sidebar') || l.includes('topbar') || l.includes('preview') || l.includes('subnav') || l.includes('footer') || l.includes('modal') || l.includes('header')) {
        console.log(`${name}:${i + 1}: ${l.trim()}`);
      }
    }
  });
}

extractZ(html, 'admin.html');
extractZ(css, 'css/admin.css');
extractZ(pf, 'js/product-form.js');
