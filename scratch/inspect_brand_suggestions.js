const fs = require('fs');

function searchEverywhere(term) {
  const files = ['js/product-form.js', 'js/db.js', 'js/admin-app.js', 'admin.html', 'docs/PRD_MASTER.md', 'docs/PRD_PRODUCT_MASTER.md'];
  files.forEach(f => {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf8');
      let idx = 0;
      while ((idx = content.indexOf(term, idx)) !== -1) {
        const lineNo = content.substring(0, idx).split('\n').length;
        console.log(`${f}:${lineNo}: ${content.split('\n')[lineNo - 1].trim()}`);
        idx += term.length;
      }
    }
  });
}

console.log('--- Songer Creative in datalists or brands ---');
searchEverywhere('datalist-product-brands');
searchEverywhere('Songer Creative');
