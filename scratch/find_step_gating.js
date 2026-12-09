const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((l, i) => {
  if (l.includes('function goToStep') || l.includes('canProceedToStep2') || l.includes('validateStep1')) {
    console.log(`L${i+1}: ${l}`);
  }
});
