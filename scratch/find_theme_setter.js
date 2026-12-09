const fs = require('fs');

['js/admin-app.js', 'js/product-form.js', 'js/theme.js', 'js/app.js'].forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    content.split('\n').forEach((l, i) => {
      if (l.includes('--color-primary') && (l.includes('setProperty') || l.includes('style'))) {
        console.log(`${file} L${i+1}: ${l.trim()}`);
      }
    });
  }
});
