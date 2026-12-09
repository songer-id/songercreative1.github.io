const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const s1Start = pf.indexOf('id="step-pane-1"');
const s1End = pf.indexOf('id="step-pane-2"');

console.log('Step 1 length:', s1End - s1Start);
fs.writeFileSync('scratch/step1_markup.html', pf.substring(s1Start, s1End));
console.log('Saved to scratch/step1_markup.html');
