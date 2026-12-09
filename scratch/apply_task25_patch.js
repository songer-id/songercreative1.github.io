const fs = require('fs');

// 1. Patch js/product-form.js
let pf = fs.readFileSync('js/product-form.js', 'utf8');
const isCrlf = pf.includes('\r\n');
pf = pf.replace(/\r\n/g, '\n');

// A. Patch getPreviewHeaderHtml
const targetHeader1 = `          <div class="space-y-0.5">
            <h4 class="preview-header-title text-xs font-bold text-slate-800 leading-tight">\${titleText}</h4>
            <p class="preview-header-subtitle text-[10px] text-slate-500 leading-snug">\${descText}</p>
          </div>`;

const replacementHeader = `          <div class="flex items-center gap-1.5 py-0.5">
            <h4 class="preview-header-title text-xs font-bold text-slate-800 leading-tight">\${titleText}</h4>
            <div class="group relative cursor-pointer inline-flex items-center text-slate-400 hover:text-slate-600 focus:text-slate-700 btn-help-popover transition-colors" tabindex="0" id="btn-tooltip-preview-info\${suffix}" role="button" aria-label="Informasi Pratinjau">
              <i class="bi bi-info-circle text-[12px]"></i>
              <div class="admin-help-tooltip preview-header-tooltip hidden group-hover:block group-focus:block absolute left-5 top-0 z-50 w-60 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl pointer-events-none leading-relaxed font-normal">
                \${descText}
              </div>
            </div>
          </div>`;

if (!pf.includes(targetHeader1)) {
  console.error('targetHeader1 not found in js/product-form.js!');
  process.exit(1);
}
// Replace all occurrences of targetHeader1 (there are 2: Step 1 and Step 2)
pf = pf.replaceAll(targetHeader1, replacementHeader);
console.log('Replaced targetHeader1 in js/product-form.js');

// B. Patch Desktop wrapper-simulate-discount-preview
const targetDeskWrap = `<div id="wrapper-simulate-discount-preview" class="w-full max-w-[260px] mx-auto flex items-center py-0.5 transition-colors">
              <button type="button" id="btn-simulate-discount-preview" class="btn-toggle-simulate-discount inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200/60 transition cursor-pointer select-none" aria-label="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}" aria-pressed="\${isSimulateDiscountActive() ? 'true' : 'false'}" title="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}">
                <span class="simulate-discount-icon-box flex items-center justify-center w-5 h-5 text-base transition-colors" style="\${isSimulateDiscountActive() ? 'color: var(--color-primary);' : 'color: #94a3b8;'}">
                  <i class="bi \${isSimulateDiscountActive() ? 'bi-eye-fill' : 'bi-eye-slash-fill'}"></i>
                </span>
                <span class="simulate-discount-label">Simulasi Diskon</span>
              </button>`;

const replacementDeskWrap = `<div id="wrapper-simulate-discount-preview" class="w-full max-w-[260px] mx-auto flex items-center py-0 transition-colors">
              <button type="button" id="btn-simulate-discount-preview" class="btn-toggle-simulate-discount inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200/60 transition cursor-pointer select-none" aria-label="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}" aria-pressed="\${isSimulateDiscountActive() ? 'true' : 'false'}" title="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}">
                <span class="simulate-discount-icon-box flex items-center justify-center w-4 h-4 text-sm transition-colors" style="\${isSimulateDiscountActive() ? 'color: var(--color-primary);' : 'color: #94a3b8;'}">
                  <i class="bi \${isSimulateDiscountActive() ? 'bi-eye-fill' : 'bi-eye-slash-fill'}"></i>
                </span>
                <span class="simulate-discount-label text-xs">Simulasi Diskon</span>
              </button>`;

if (!pf.includes(targetDeskWrap)) {
  console.error('targetDeskWrap not found in js/product-form.js!');
  process.exit(1);
}
pf = pf.replace(targetDeskWrap, replacementDeskWrap);
console.log('Replaced targetDeskWrap in js/product-form.js');

// C. Patch Mobile wrapper-simulate-discount-preview-mob
const targetMobWrap = `<div id="wrapper-simulate-discount-preview-mob" class="w-full max-w-[260px] flex items-center py-0.5 transition-colors">
              <button type="button" id="btn-simulate-discount-preview-mob" class="btn-toggle-simulate-discount inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200/60 transition cursor-pointer select-none" aria-label="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}" aria-pressed="\${isSimulateDiscountActive() ? 'true' : 'false'}" title="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}">
                <span class="simulate-discount-icon-box flex items-center justify-center w-5 h-5 text-base transition-colors" style="\${isSimulateDiscountActive() ? 'color: var(--color-primary);' : 'color: #94a3b8;'}">
                  <i class="bi \${isSimulateDiscountActive() ? 'bi-eye-fill' : 'bi-eye-slash-fill'}"></i>
                </span>
                <span class="simulate-discount-label">Simulasi Diskon</span>
              </button>`;

const replacementMobWrap = `<div id="wrapper-simulate-discount-preview-mob" class="w-full max-w-[260px] flex items-center py-0 transition-colors">
              <button type="button" id="btn-simulate-discount-preview-mob" class="btn-toggle-simulate-discount inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200/60 transition cursor-pointer select-none" aria-label="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}" aria-pressed="\${isSimulateDiscountActive() ? 'true' : 'false'}" title="\${isSimulateDiscountActive() ? 'Sembunyikan simulasi diskon' : 'Tampilkan simulasi diskon'}">
                <span class="simulate-discount-icon-box flex items-center justify-center w-4 h-4 text-sm transition-colors" style="\${isSimulateDiscountActive() ? 'color: var(--color-primary);' : 'color: #94a3b8;'}">
                  <i class="bi \${isSimulateDiscountActive() ? 'bi-eye-fill' : 'bi-eye-slash-fill'}"></i>
                </span>
                <span class="simulate-discount-label text-xs">Simulasi Diskon</span>
              </button>`;

if (!pf.includes(targetMobWrap)) {
  console.error('targetMobWrap not found in js/product-form.js!');
  process.exit(1);
}
pf = pf.replace(targetMobWrap, replacementMobWrap);
console.log('Replaced targetMobWrap in js/product-form.js');

if (isCrlf) {
  pf = pf.replace(/\n/g, '\r\n');
}
fs.writeFileSync('js/product-form.js', pf, 'utf8');
console.log('Saved js/product-form.js successfully!');

// 2. Patch css/admin.css
let css = fs.readFileSync('css/admin.css', 'utf8');
const isCssCrlf = css.includes('\r\n');
css = css.replace(/\r\n/g, '\n');

const cssRulesTask25 = `
/* ==========================================================================
   TASK 2.5 — TOOLTIP INFORMASI PREVIEW & COMPACT WRAPPER SIMULASI DISKON
   ========================================================================== */

/* 1. Compact Wrapper Simulasi Diskon (Desktop & Mobile) */
#wrapper-simulate-discount-preview,
#wrapper-simulate-discount-preview-mob {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0.25rem !important;
  min-height: auto !important;
  height: auto !important;
  flex-shrink: 0 !important;
}

.btn-toggle-simulate-discount {
  min-height: 28px !important;
  padding: 0.25rem 0.5rem !important;
  border-radius: 0.375rem !important; /* rounded-md (6px) */
  line-height: 1 !important;
  gap: 0.375rem !important;
  transition: background-color 0.15s ease, color 0.15s ease;
}

@media (max-width: 1023px) {
  .btn-toggle-simulate-discount {
    min-height: 36px !important; /* Touch target nyaman pada mobile >= 36px */
    padding: 0.375rem 0.625rem !important;
  }
}

.btn-toggle-simulate-discount .simulate-discount-icon-box {
  width: 1rem !important;
  height: 1rem !important;
  font-size: 0.875rem !important; /* 14px */
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
}

.btn-toggle-simulate-discount .simulate-discount-label {
  font-size: 0.75rem !important; /* text-xs (12px) */
  font-weight: 600 !important;
  line-height: 1 !important;
}

/* Mengurangi gap antar elemen di body preview agar preview produk lebih leluasa */
#desktop-preview-body:has(.mini-pdp-card),
#desktop-preview-body.preview-body-step2 {
  padding-top: 0.5rem !important;
  padding-bottom: 0.5rem !important;
}

#desktop-preview-body:has(.mini-pdp-card) > :not([hidden]) ~ :not([hidden]),
#desktop-preview-body.preview-body-step2 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0 !important;
  margin-top: 0.375rem !important; /* Mengurangi jarak 16px bawaan space-y-4 menjadi 6px */
  margin-bottom: 0 !important;
}

#mobile-preview-body:has(.mini-pdp-card) > :not([hidden]) ~ :not([hidden]),
#mobile-preview-body.preview-body-step2 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0 !important;
  margin-top: 0.375rem !important;
  margin-bottom: 0 !important;
}

/* 2. Tooltip Informasi Header Preview */
.preview-header-info-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.15s ease;
}

.preview-header-info-trigger:hover,
.preview-header-info-trigger:focus-visible {
  color: #475569;
}
`;

css = css.trimEnd() + '\n' + cssRulesTask25.trim() + '\n';

if (isCssCrlf) {
  css = css.replace(/\n/g, '\r\n');
}
fs.writeFileSync('css/admin.css', css, 'utf8');
console.log('Saved css/admin.css successfully!');
