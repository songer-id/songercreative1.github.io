const fs = require('fs');
const path = require('path');

// 1. Patch css/admin.css
const cssPath = path.join(__dirname, '..', 'css', 'admin.css');
let css = fs.readFileSync(cssPath, 'utf8');

const targetCss = `@media (min-width: 640px) {
  /* Desktop Step 2: Jarak Bawah Compact & Konsisten 0.75rem (12px) dengan Jarak Antarkartu */
  #step2-cards-container {
    padding-bottom: 0.75rem !important;
  }

  /* Hilangkan padding-bottom berlebih dari pembungkus form di Step 2 Desktop */
  #product-form-wrapper[data-step="2"],
  #product-form-wrapper:has(#step-pane-2:not(.hidden)) {
    padding-bottom: 0 !important;
  }
}`;

const replaceCss = `@media (min-width: 640px) {
  /* Desktop Step 1 & Step 2: Jarak Bawah Compact & Konsisten 0.75rem (12px) */
  #step-pane-1,
  #step2-cards-container {
    padding-bottom: 0.75rem !important;
  }

  /* Hilangkan padding-bottom sm:pb-12 (48px) dari pembungkus form di Desktop */
  #product-form-wrapper {
    padding-bottom: 0 !important;
  }
}

/* Tombol Aksi Step 1 & Step 2 Flat: Bebas Efek Bayangan / Box Shadow */
#btn-step-1-cancel,
#btn-step-1-next,
#btn-step-2-prev,
#btn-save-draft,
#btn-submit-product,
#btn-step-1-cancel:hover,
#btn-step-1-next:hover,
#btn-step-2-prev:hover,
#btn-save-draft:hover,
#btn-submit-product:hover,
#btn-step-1-cancel:active,
#btn-step-1-next:active,
#btn-step-2-prev:active,
#btn-save-draft:active,
#btn-submit-product:active {
  box-shadow: none !important;
  filter: none !important;
}`;

function safeReplace(str, target, replacement, label) {
  const targetCRLF = target.replace(/\r?\n/g, '\r\n');
  const replacementCRLF = replacement.replace(/\r?\n/g, '\r\n');
  if (str.includes(targetCRLF)) {
    return str.replace(targetCRLF, replacementCRLF);
  }
  const targetLF = target.replace(/\r?\n/g, '\n');
  const replacementLF = replacement.replace(/\r?\n/g, '\n');
  if (str.includes(targetLF)) {
    return str.replace(targetLF, replacementLF);
  }
  throw new Error(`Failed to find target for: ${label}`);
}

css = safeReplace(css, targetCss, replaceCss, 'css desktop spacing & button shadow');
css = css.replace(/\r?\n/g, '\r\n');
fs.writeFileSync(cssPath, css, 'utf8');
console.log('css/admin.css successfully updated!');

// 2. Patch js/product-form.js
const jsPath = path.join(__dirname, '..', 'js', 'product-form.js');
let js = fs.readFileSync(jsPath, 'utf8');

// Target 1: Model Kartu Produk border-b removal
const targetJsModel = `                  <!-- Input 3: Pilih Jenis Model Kartu Produk (Hanya jika Etalase ON) -->
                  <div id="section-step1-input3-cardmodel" class="\${!primaryState.is_active ? 'hidden' : 'space-y-3'}">
                    <hr class="border-slate-100" />
                    <div class="border-b border-slate-100 pb-2">
                      <label class="block text-xs font-bold text-slate-800">
                        Model Kartu Produk <span class="text-red-500">*</span>
                      </label>
                    </div>`;

const replaceJsModel = `                  <!-- Input 3: Pilih Jenis Model Kartu Produk (Hanya jika Etalase ON) -->
                  <div id="section-step1-input3-cardmodel" class="\${!primaryState.is_active ? 'hidden' : 'space-y-3'}">
                    <hr class="border-slate-100" />
                    <div class="mb-1.5">
                      <label class="block text-xs font-bold text-slate-800">
                        Model Kartu Produk <span class="text-red-500">*</span>
                      </label>
                    </div>`;

// Target 2: Foto Produk border-b removal
const targetJsPhoto = `                    <!-- Input 4: Foto Produk * (Hanya jika Etalase ON) -->
                    <div id="section-step1-input4-photo" class="\${!primaryState.is_active ? 'hidden' : 'space-y-3'}">
                      <hr class="border-slate-100" />
                      <div class="border-b border-slate-100 pb-2">
                        <div class="flex items-center justify-between flex-wrap gap-2">
                          <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                            <span>Foto Produk</span> <span class="text-red-500">*</span>
                          </label>
                          <span id="gallery-ratio-badge" class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Rasio \${getActiveCardRatioInfo().ratioText}</span>
                        </div>
                      </div>`;

const replaceJsPhoto = `                    <!-- Input 4: Foto Produk * (Hanya jika Etalase ON) -->
                    <div id="section-step1-input4-photo" class="\${!primaryState.is_active ? 'hidden' : 'space-y-3'}">
                      <hr class="border-slate-100" />
                      <div class="flex items-center justify-between flex-wrap gap-2 mb-1.5">
                        <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                          <span>Foto Produk</span> <span class="text-red-500">*</span>
                        </label>
                        <span id="gallery-ratio-badge" class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Rasio \${getActiveCardRatioInfo().ratioText}</span>
                      </div>`;

// Target 3: Remove shadow from Step 1 next button
const targetJsStep1Btn = `<button type="button" id="btn-step-1-next" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-md flex items-center gap-2 transition cursor-pointer">`;
const replaceJsStep1Btn = `<button type="button" id="btn-step-1-next" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">`;

// Target 4: Remove shadow from Step 2 draft button
const targetJsStep2Draft = `<button type="button" id="btn-save-draft" class="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer">`;
const replaceJsStep2Draft = `<button type="button" id="btn-save-draft" class="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-none transition flex items-center gap-2 cursor-pointer">`;

// Target 5: Remove shadow from Step 2 submit button
const targetJsStep2Submit = `<button type="button" id="btn-submit-product" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-lg flex items-center gap-2 transition cursor-pointer">`;
const replaceJsStep2Submit = `<button type="button" id="btn-submit-product" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">`;

js = safeReplace(js, targetJsModel, replaceJsModel, 'Model Kartu Produk border-b removal');
js = safeReplace(js, targetJsPhoto, replaceJsPhoto, 'Foto Produk border-b removal');
js = safeReplace(js, targetJsStep1Btn, replaceJsStep1Btn, 'Step 1 next button shadow removal');
js = safeReplace(js, targetJsStep2Draft, replaceJsStep2Draft, 'Step 2 draft button shadow removal');
js = safeReplace(js, targetJsStep2Submit, replaceJsStep2Submit, 'Step 2 submit button shadow removal');

js = js.replace(/\r?\n/g, '\r\n');
fs.writeFileSync(jsPath, js, 'utf8');
console.log('js/product-form.js successfully updated!');
