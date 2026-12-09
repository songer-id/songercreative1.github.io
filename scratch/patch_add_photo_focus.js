const fs = require('fs');

const pfPath = 'js/product-form.js';
let pf = fs.readFileSync(pfPath, 'utf8');

// 1. Add tabindex="0" role="button" to #btn-slot-add-photo
const targetAddPhotoMarkup = `<div id="btn-slot-add-photo" data-action="add-photo"`;
const replacementAddPhotoMarkup = `<div id="btn-slot-add-photo" tabindex="0" role="button" data-action="add-photo"`;

if (!pf.includes(targetAddPhotoMarkup)) {
  console.error('targetAddPhotoMarkup not found!');
  process.exit(1);
}
pf = pf.replace(targetAddPhotoMarkup, replacementAddPhotoMarkup);
console.log('1. Added tabindex="0" role="button" to btn-slot-add-photo');

// 2. Update focus logic in focusAndHighlightValidationTarget to properly focus focusCandidate
const targetFocusCandidate = `      // 6. Arahkan fokus ke input terkait apabila elemen mendukung fokus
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

const replacementFocusCandidate = `      // 6. Arahkan fokus ke input terkait apabila elemen mendukung fokus
      let focusCandidate = null;
      if (typeof activeEl.focus === 'function' && activeEl.tagName !== 'TR' && activeEl.tagName !== 'TABLE' && !activeEl.classList.contains('hidden') && (activeEl.tagName !== 'DIV' || activeEl.hasAttribute('tabindex') || activeEl.id === 'btn-slot-add-photo')) {
        focusCandidate = activeEl;
      } else if (typeof activeEl.querySelector === 'function') {
        focusCandidate = activeEl.querySelector('#btn-slot-add-photo, button:not([disabled]):not(.hidden), input:not([type="hidden"]):not([type="file"]):not(.hidden), select:not(.hidden), textarea:not(.hidden), input:not([type="hidden"]):not(.hidden)');
      }

      if (focusCandidate) {
        if (focusCandidate.tagName === 'DIV' && !focusCandidate.hasAttribute('tabindex')) {
          focusCandidate.tabIndex = 0;
        }
        if (typeof focusCandidate.focus === 'function') {
          try {
            focusCandidate.focus({ preventScroll: true });
          } catch (err) { }
        }
      }`;

if (!pf.includes(targetFocusCandidate)) {
  console.error('targetFocusCandidate not found!');
  process.exit(1);
}
pf = pf.replace(targetFocusCandidate, replacementFocusCandidate);
console.log('2. Updated focus handling in focusAndHighlightValidationTarget');

fs.writeFileSync(pfPath, pf, 'utf8');
console.log('SUCCESS: patch_add_photo_focus applied.');
