const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const target = `      const s1FooterSec = document.getElementById('section-step1-input7-footers');
      if (s1FooterSec) {
        if (variantCode === 'C') {
          s1FooterSec.classList.remove('hidden');
          s1FooterSec.classList.add('space-y-4');
        } else {
          s1FooterSec.classList.add('hidden');
          s1FooterSec.classList.remove('space-y-4');
        }
      }`;

const normTarget = target.replace(/\r?\n/g, eol);
const idx = content.indexOf(normTarget);
console.log('Target found:', idx !== -1);
if (idx !== -1) {
  const second = content.indexOf(normTarget, idx + normTarget.length);
  console.log('Target unique:', second === -1);
}
