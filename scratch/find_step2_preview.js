const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

pf.split('\n').forEach((line, idx) => {
  if (line.includes('currentStep === 2') && (line.includes('preview') || line.includes('card') || line.includes('pdp') || line.includes('render'))) {
    console.log(`L${idx+1}: ${line.trim()}`);
  }
});
