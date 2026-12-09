const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');

app.split('\n').forEach((l, i) => {
  if (l.includes('ProductForm') || l.includes('updateProductCardLivePreview') || l.includes('applyTheme')) {
    console.log(`L${i+1}: ${l}`);
  }
});
