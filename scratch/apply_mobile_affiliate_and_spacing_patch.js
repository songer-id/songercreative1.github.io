const fs = require('fs');
const path = require('path');

// 1. Patch css/admin.css
const cssPath = path.join(__dirname, '..', 'css', 'admin.css');
let cssContent = fs.readFileSync(cssPath, 'utf8');

const targetCss1 = `  #view-product-form,
  #form-container,
  #product-form-wrapper,
  #wizard-form-col {
    padding-left: 0 !important;
    padding-right: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 2rem !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    margin-top: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  /* Padding horizontal tipis (px-1.5 / px-2) khusus untuk konten step pane agar kartu lapang maksimal */
  #step-pane-1 {
    padding-top: 0.75rem !important;
  }

  #step-pane-1,
  #step2-cards-container {
    padding-left: 0.375rem !important;
    /* px-1.5 tipis */
    padding-right: 0.375rem !important;
    /* px-1.5 tipis */
    padding-bottom: 2rem !important;`;

const replaceCss1 = `  #view-product-form,
  #form-container,
  #product-form-wrapper,
  #wizard-form-col {
    padding-left: 0 !important;
    padding-right: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    margin-top: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  /* Padding horizontal tipis (px-1.5 / px-2) khusus untuk konten step pane agar kartu lapang maksimal */
  #step-pane-1 {
    padding-top: 0.75rem !important;
  }

  #step-pane-1,
  #step2-cards-container {
    padding-left: 0.375rem !important;
    /* px-1.5 tipis */
    padding-right: 0.375rem !important;
    /* px-1.5 tipis */
    padding-bottom: 1rem !important;`;

const targetCss2 = `  /* Input Pencarian Dropdown Kategori & Subkategori Step 2 (Mobile Compact & Anti-Overlap) */
  #view-product-form input.step2-dropdown-search-input,
  .step2-section-card input.step2-dropdown-search-input,
  #input-search-step2-cat,
  #input-search-step2-subcat {
    min-height: 32px !important;
    height: 32px !important;
    font-size: 0.75rem !important;
    /* 12px text-xs */
    padding-left: 2rem !important;
    /* 32px: ruang bersih lapang dari ikon pencarian di kiri */
    padding-right: 0.625rem !important;
    padding-top: 0.25rem !important;
    padding-bottom: 0.25rem !important;
    border-radius: 0.375rem !important;
    /* 6px */
    line-height: 1.25 !important;
  }`;

const replaceCss2 = `  /* Input Pencarian Dropdown Kategori & Subkategori Step 2 (Mobile Compact & Anti-Overlap) */
  #view-product-form input.step2-dropdown-search-input,
  .step2-section-card input.step2-dropdown-search-input,
  #input-search-step2-cat,
  #input-search-step2-subcat {
    min-height: 32px !important;
    height: 32px !important;
    font-size: 0.75rem !important;
    /* 12px text-xs */
    padding-left: 2rem !important;
    /* 32px: ruang bersih lapang dari ikon pencarian di kiri */
    padding-right: 0.625rem !important;
    padding-top: 0.25rem !important;
    padding-bottom: 0.25rem !important;
    border-radius: 0.375rem !important;
    /* 6px */
    line-height: 1.25 !important;
  }

  /* Input dengan Prefix Rp di Komisi Afiliasi (Preserve Left Padding dari Prefix Absolute Rp) */
  #input-affiliate-min-order,
  .step2-section-card #input-affiliate-min-order {
    padding-left: 2.375rem !important;
    /* 38px: ruang bersih lapang dari prefix Rp di kiri (left: 12px) */
    padding-right: 0.75rem !important;
  }

  .tier-comm-val.pl-8,
  .step2-section-card input.tier-comm-val.pl-8 {
    padding-left: 2rem !important;
    /* 32px: ruang bersih lapang dari prefix Rp di tabel tier */
  }`;

const targetCss3 = `  #view-product-form input::placeholder,
  #view-product-form textarea::placeholder,
  .step2-section-card input::placeholder,
  .step2-section-card textarea::placeholder {
    font-size: 0.8125rem !important;
    /* 13px */
    color: #94a3b8 !important;
    /* slate-400 */
  }`;

const replaceCss3 = `  #view-product-form input::placeholder,
  #view-product-form textarea::placeholder,
  .step2-section-card input::placeholder,
  .step2-section-card textarea::placeholder {
    font-size: 0.8125rem !important;
    /* 13px */
    font-weight: 400 !important;
    color: #94a3b8 !important;
    /* slate-400 */
    text-overflow: ellipsis !important;
    overflow: hidden !important;
    white-space: nowrap !important;
  }`;

const targetCss4 = `@media (max-width: 639px) {

  #step-pane-1,
  #step2-cards-container {
    padding-left: 0.375rem !important;
    /* px-1.5 tipis */
    padding-right: 0.375rem !important;
    /* px-1.5 tipis */
    padding-top: 0 !important;
    padding-bottom: 2rem !important;
  }
}`;

const replaceCss4 = `@media (max-width: 639px) {

  #step-pane-1,
  #step2-cards-container {
    padding-left: 0.375rem !important;
    /* px-1.5 tipis */
    padding-right: 0.375rem !important;
    /* px-1.5 tipis */
    padding-top: 0 !important;
    padding-bottom: 1rem !important;
    gap: 0.625rem !important;
  }

  #step2-footer-actions {
    padding-top: 0.625rem !important;
    padding-bottom: 0.625rem !important;
    padding-left: 0.75rem !important;
    padding-right: 0.75rem !important;
  }
}`;

// Normalizer helper for CRLF / LF
function safeReplace(str, target, replacement, label) {
  // Try exact match first
  if (str.includes(target)) {
    return str.replace(target, replacement);
  }
  // Try CRLF-normalized match
  const targetCRLF = target.replace(/\r?\n/g, '\r\n');
  const replacementCRLF = replacement.replace(/\r?\n/g, '\r\n');
  if (str.includes(targetCRLF)) {
    return str.replace(targetCRLF, replacementCRLF);
  }
  // Try LF-normalized match
  const targetLF = target.replace(/\r?\n/g, '\n');
  const replacementLF = replacement.replace(/\r?\n/g, '\n');
  if (str.includes(targetLF)) {
    return str.replace(targetLF, replacementLF);
  }
  throw new Error(`Failed to find target for: ${label}`);
}

cssContent = safeReplace(cssContent, targetCss1, replaceCss1, 'targetCss1 (container bottom padding)');
cssContent = safeReplace(cssContent, targetCss2, replaceCss2, 'targetCss2 (affiliate prefix padding)');
cssContent = safeReplace(cssContent, targetCss3, replaceCss3, 'targetCss3 (placeholder styles)');
cssContent = safeReplace(cssContent, targetCss4, replaceCss4, 'targetCss4 (step2 cards container mobile gap & footer padding)');

fs.writeFileSync(cssPath, cssContent, 'utf8');
console.log('css/admin.css successfully updated!');

// 2. Patch js/product-form.js
const jsPath = path.join(__dirname, '..', 'js', 'product-form.js');
let jsContent = fs.readFileSync(jsPath, 'utf8');

const targetJs1 = `      <!-- Bagian Komisi Afiliasi Produk (Clean Flat & Compact SaaS Layout) -->
      <div class="border-t border-slate-100 pt-4 space-y-4" id="section-product-affiliate-commission">`;

const replaceJs1 = `      <!-- Bagian Komisi Afiliasi Produk (Clean Flat & Compact SaaS Layout) -->
      <div class="border-t border-slate-100 pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4" id="section-product-affiliate-commission">`;

const targetJs2 = `<div id="affiliate-commission-config-box" class="\${isEnabled ? 'block' : 'hidden'} space-y-4" style="display: \${isEnabled ? 'block' : 'none'};">`;
const replaceJs2 = `<div id="affiliate-commission-config-box" class="\${isEnabled ? 'block' : 'hidden'} space-y-2.5 sm:space-y-4" style="display: \${isEnabled ? 'block' : 'none'};">`;

const targetJs3 = `<div id="affiliate-mode-single" class="\${mode === 'single' ? 'block' : 'hidden'} space-y-3" style="display: \${mode === 'single' ? 'block' : 'none'};">`;
const replaceJs3 = `<div id="affiliate-mode-single" class="\${mode === 'single' ? 'block' : 'hidden'} space-y-2 sm:space-y-3" style="display: \${mode === 'single' ? 'block' : 'none'};">`;

const targetJs4 = `<div id="affiliate-single-helper-box" class="mt-2 text-slate-600 text-[11px] flex items-center justify-between \${helper.isVisible ? 'flex' : 'hidden'}">`;
const replaceJs4 = `<div id="affiliate-single-helper-box" class="mt-1.5 sm:mt-2 text-slate-600 text-[11px] flex items-center justify-between \${helper.isVisible ? 'flex' : 'hidden'}">`;

const targetJs5 = `          <!-- Syarat Tambahan: Min. Nilai Pesanan (Rp) -->
          <div class="border-t border-slate-100 pt-3 mt-3">`;
const replaceJs5 = `          <!-- Syarat Tambahan: Min. Nilai Pesanan (Rp) -->
          <div class="border-t border-slate-100 pt-2 sm:pt-2.5">`;

const targetJs6 = `        <!-- CARD 7: LAINNYA (GATED) -->
        \${missingCard5.length > 0 ? renderFlashbackCard('Lainnya', 'bi-sliders', missingCard5, 'card-step2-others') : \`
          <div class="bg-white rounded-lg border-0 shadow-none p-4 sm:p-6 space-y-4 sm:space-y-6 step2-section-card" id="card-step2-others">`;
const replaceJs6 = `        <!-- CARD 7: LAINNYA (GATED) -->
        \${missingCard5.length > 0 ? renderFlashbackCard('Lainnya', 'bi-sliders', missingCard5, 'card-step2-others') : \`
          <div class="bg-white rounded-lg border-0 shadow-none p-3.5 sm:p-6 space-y-3 sm:space-y-6 step2-section-card" id="card-step2-others">`;

const targetJs7 = `        <!-- TOMBOL AKSI BAWAH STEP 2: KEMBALI, SIMPAN DRAF, SIMPAN PRODUK -->
        <div id="step2-footer-actions" class="step2-footer-actions bg-white rounded-lg border-0 shadow-none p-4 flex items-center justify-between flex-wrap gap-3">`;
const replaceJs7 = `        <!-- TOMBOL AKSI BAWAH STEP 2: KEMBALI, SIMPAN DRAF, SIMPAN PRODUK -->
        <div id="step2-footer-actions" class="step2-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">`;

jsContent = safeReplace(jsContent, targetJs1, replaceJs1, 'targetJs1 (affiliate section padding & space-y)');
jsContent = safeReplace(jsContent, targetJs2, replaceJs2, 'targetJs2 (affiliate config box space-y)');
jsContent = safeReplace(jsContent, targetJs3, replaceJs3, 'targetJs3 (affiliate single mode space-y)');
jsContent = safeReplace(jsContent, targetJs4, replaceJs4, 'targetJs4 (affiliate single helper box margin)');
jsContent = safeReplace(jsContent, targetJs5, replaceJs5, 'targetJs5 (syarat tambahan double margin removal)');
jsContent = safeReplace(jsContent, targetJs6, replaceJs6, 'targetJs6 (card 7 compact mobile padding)');
jsContent = safeReplace(jsContent, targetJs7, replaceJs7, 'targetJs7 (footer actions compact mobile padding)');

fs.writeFileSync(jsPath, jsContent, 'utf8');
console.log('js/product-form.js successfully updated!');
