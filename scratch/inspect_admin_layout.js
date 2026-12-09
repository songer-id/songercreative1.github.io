const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');
const lines = html.split('\n');

lines.forEach((l, i) => {
  if (l.includes('admin-main-topbar') || l.includes('admin-main-sidebar') || l.includes('admin-main-viewport') || l.includes('view-product-form')) {
    console.log(`line ${i + 1}: ${l}`);
  }
});
