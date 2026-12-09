const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const s1Start = pf.indexOf('id="step1-footer-actions"');
console.log('--- STEP 1 FOOTER ACTIONS MARKUP ---');
console.log(pf.substring(s1Start - 50, s1Start + 1200));

const s2Start = pf.indexOf('id="step2-footer-actions"');
console.log('--- STEP 2 FOOTER ACTIONS MARKUP ---');
console.log(pf.substring(s2Start - 50, s2Start + 2200));
