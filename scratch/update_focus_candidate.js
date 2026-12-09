const fs = require('fs');

const pfPath = 'js/product-form.js';
let pf = fs.readFileSync(pfPath, 'utf8');

const targetFocusStep6 = `      // 6. Arahkan fokus ke input terkait apabila elemen mendukung fokus
      const focusCandidate = (typeof activeEl.focus === 'function' && activeEl.tagName !== 'DIV' && activeEl.tagName !== 'TR' && activeEl.tagName !== 'TABLE')
        ? activeEl
        : (typeof activeEl.querySelector === 'function' ? activeEl.querySelector('input:not([type="hidden"]), select, textarea, button') : null);

      if (focusCandidate && typeof focusCandidate.focus === 'function') {
        try {
          focusCandidate.focus({ preventScroll: true });
        } catch (err) { }
      }`;

const replacementFocusStep6 = `      // 6. Arahkan fokus ke input terkait apabila elemen mendukung fokus
      let focusCandidate = null;
      if (typeof activeEl.focus === 'function' && activeEl.tagName !== 'DIV' && activeEl.tagName !== 'TR' && activeEl.tagName !== 'TABLE' && !activeEl.classList.contains('hidden')) {
        focusCandidate = activeEl;
      } else if (typeof activeEl.querySelector === 'function') {
        focusCandidate = activeEl.querySelector('#btn-slot-add-photo, button:not([disabled]):not(.hidden), input:not([type="hidden"]):not([type="file"]):not(.hidden), select:not(.hidden), textarea:not(.hidden), input:not([type="hidden"]):not(.hidden)');
      }

      if (focusCandidate && typeof focusCandidate.focus === 'function') {
        try {
          focusCandidate.focus({ preventScroll: true });
        } catch (err) { }
      }`;

if (!pf.includes(targetFocusStep6)) {
  console.error('Target focus step 6 not found!');
  process.exit(1);
}
pf = pf.replace(targetFocusStep6, replacementFocusStep6);
fs.writeFileSync(pfPath, pf, 'utf8');
console.log('Updated focusCandidate selector in product-form.js');
