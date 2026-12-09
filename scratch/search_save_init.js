const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

const lines = code.split('\n');
lines.forEach((l, i) => {
  if (l.includes('saveProduct') || l.includes('initEditMode') || l.includes('buildProductPayload') || l.includes('collectProductFormData')) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});

