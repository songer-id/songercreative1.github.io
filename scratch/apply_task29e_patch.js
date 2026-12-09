const fs = require('fs');

let code = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = code.includes('\r\n');
const EOL = isCRLF ? '\r\n' : '\n';

// 1. Remove Desktop sample badge markup
const deskTarget = [
  '              <!-- Penanda Footer Contoh Desktop (Task SC-ADMIN-CARD-PRESET-DROPDOWNS-13B-R1) -->',
  '              <div id="preview-footer-sample-badge" class="hidden inline-flex items-center justify-center gap-1 text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full mb-2 font-normal select-none">',
  '                <i class="bi bi-info-circle text-[10px]"></i>',
  '                <span>Label Footer 1 belum diisi; pratinjau menggunakan contoh.</span>',
  '              </div>' + EOL
].join(EOL);

if (!code.includes(deskTarget)) {
  console.error('Desktop target not found!');
  process.exit(1);
}
code = code.replace(deskTarget, '');
console.log('1. Desktop sample badge removed.');

// 2. Remove Mobile sample badge markup
const mobTarget = [
  '              <!-- Penanda Footer Contoh Mobile (Task SC-ADMIN-CARD-PRESET-DROPDOWNS-13B-R1) -->',
  '              <div id="preview-footer-sample-badge-mob" class="hidden inline-flex items-center justify-center gap-1 text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full mb-2 font-normal select-none">',
  '                <i class="bi bi-info-circle text-[10px]"></i>',
  '                <span>Label Footer 1 belum diisi; pratinjau menggunakan contoh.</span>',
  '              </div>' + EOL
].join(EOL);

if (!code.includes(mobTarget)) {
  console.error('Mobile target not found!');
  process.exit(1);
}
code = code.replace(mobTarget, '');
console.log('2. Mobile sample badge removed.');

// 3. Remove hasSampleFooter assignment
const hasSampleTarget = '    const hasSampleFooter = isSampleDemoActive;' + EOL + EOL;
if (!code.includes(hasSampleTarget)) {
  console.error('hasSampleTarget not found!');
  process.exit(1);
}
code = code.replace(hasSampleTarget, '');
console.log('3. hasSampleFooter assignment removed.');

// 4. Remove badge update logic in updateProductCardLivePreview
const badgeLogicTarget = [
  '    [',
  '      document.getElementById(\'preview-footer-sample-badge\'),',
  '      document.getElementById(\'preview-footer-sample-badge-mob\')',
  '    ].forEach(badge => {',
  '      if (badge) {',
  '        if (hasSampleFooter) badge.classList.remove(\'hidden\');',
  '        else badge.classList.add(\'hidden\');',
  '      }',
  '    });' + EOL + EOL
].join(EOL);

if (!code.includes(badgeLogicTarget)) {
  console.error('badgeLogicTarget not found!');
  process.exit(1);
}
code = code.replace(badgeLogicTarget, '');
console.log('4. Badge update logic removed.');

fs.writeFileSync('js/product-form.js', code, 'utf8');
console.log('SUCCESS: All Task 2.9E modifications applied to js/product-form.js.');
