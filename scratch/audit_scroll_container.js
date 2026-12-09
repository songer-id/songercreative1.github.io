const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.includes('admin-main-viewport') || l.includes('view-product-form') || l.includes('admin-app') || l.includes('step2-sticky') || l.includes('step2-subnav')) {
    console.log(`${i + 1}: ${l.trim().slice(0, 120)}`);
  }
});
