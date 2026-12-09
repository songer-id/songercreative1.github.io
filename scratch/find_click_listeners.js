const fs = require('fs');
const code = fs.readFileSync('d:/pos-songer-creative/js/product-form.js', 'utf8');
const lines = code.split('\n');
lines.forEach((l, i) => {
  if (l.includes("addEventListener('click") || l.includes('addEventListener("click')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

