const fs = require('fs');

// 1. Update js/product-form.js
const pfPath = 'js/product-form.js';
let pf = fs.readFileSync(pfPath, 'utf8');

// Step 1 Footer Actions
const targetS1Actions = `<div id="step1-footer-actions" class="step1-footer-actions product-form-footer-actions bg-white rounded-lg border-0 shadow-none p-4 flex items-center justify-between">
                <button type="button" id="btn-step-1-cancel" class="px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5" style="background-color: #ffffff; color: var(--color-primary);">
                  <i class="bi bi-x-lg"></i>
                  <span>Batal</span>
                </button>
                <button type="button" id="btn-step-1-next" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">
                  <span>Lanjutkan</span>
                  <i class="bi bi-arrow-right"></i>
                </button>
              </div>`;

const replacementS1Actions = `<div id="step1-footer-actions" class="step1-footer-actions product-form-footer-actions bg-white rounded-lg border-0 shadow-none p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <button type="button" id="btn-step-1-cancel" class="w-full sm:w-auto justify-center px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5" style="background-color: #ffffff; color: var(--color-primary);">
                  <i class="bi bi-x-lg"></i>
                  <span>Batal</span>
                </button>
                <button type="button" id="btn-step-1-next" class="w-full sm:w-auto justify-center btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">
                  <span>Lanjutkan</span>
                  <i class="bi bi-arrow-right"></i>
                </button>
              </div>`;

if (!pf.includes(targetS1Actions)) {
  console.error('Target S1 actions not found!');
  process.exit(1);
}
pf = pf.replace(targetS1Actions, replacementS1Actions);
console.log('1. Updated Step 1 footer actions markup in js/product-form.js');

// Step 2 Footer Actions
const targetS2Actions = `<div id="step2-footer-actions" class="product-form-footer-actions step2-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">
          <button type="button" id="btn-step-2-prev" class="px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-2 cursor-pointer" style="background-color: #ffffff; color: var(--color-primary);">
            <i class="bi bi-arrow-left"></i>
            <span>\${formMode === 'edit' ? 'Batal / Kembali ke Daftar' : 'Kembali'}</span>
          </button>

          <div class="flex items-center gap-3">
            <!-- Tombol Simpan Draf -->
            <button type="button" id="btn-save-draft" class="px-5 py-2.5 rounded-md border-0 bg-white hover:bg-slate-50 text-xs font-bold shadow-none transition flex items-center gap-2 cursor-pointer" style="color: var(--color-primary);">
              <i class="bi bi-file-earmark-text"></i>
              <span>Simpan Draf</span>
            </button>

            <!-- Tombol Simpan Produk -->
            <button type="button" id="btn-submit-product" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">
              <span id="btn-submit-spinner" class="hidden w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <i id="btn-submit-icon" class="bi bi-floppy"></i>
              <span id="btn-submit-text">Simpan Produk</span>
            </button>
          </div>
        </div>`;

const replacementS2Actions = `<div id="step2-footer-actions" class="product-form-footer-actions step2-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
          <button type="button" id="btn-step-2-prev" class="w-full sm:w-auto justify-center px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-2 cursor-pointer" style="background-color: #ffffff; color: var(--color-primary);">
            <i class="bi bi-arrow-left"></i>
            <span>\${formMode === 'edit' ? 'Batal / Kembali ke Daftar' : 'Kembali'}</span>
          </button>

          <div class="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <!-- Tombol Simpan Draf -->
            <button type="button" id="btn-save-draft" class="w-full sm:w-auto justify-center px-5 py-2.5 rounded-md border-0 bg-white hover:bg-slate-50 text-xs font-bold shadow-none transition flex items-center gap-2 cursor-pointer" style="color: var(--color-primary);">
              <i class="bi bi-file-earmark-text"></i>
              <span>Simpan Draf</span>
            </button>

            <!-- Tombol Simpan Produk -->
            <button type="button" id="btn-submit-product" class="w-full sm:w-auto justify-center btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none flex items-center gap-2 transition cursor-pointer">
              <span id="btn-submit-spinner" class="hidden w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <i id="btn-submit-icon" class="bi bi-floppy"></i>
              <span id="btn-submit-text">Simpan Produk</span>
            </button>
          </div>
        </div>`;

if (!pf.includes(targetS2Actions)) {
  console.error('Target S2 actions not found!');
  process.exit(1);
}
pf = pf.replace(targetS2Actions, replacementS2Actions);
console.log('2. Updated Step 2 footer actions markup in js/product-form.js');

fs.writeFileSync(pfPath, pf, 'utf8');

// 2. Update css/admin.css
const cssPath = 'css/admin.css';
let css = fs.readFileSync(cssPath, 'utf8');

const cssAddition = `
/* ==========================================================================
   TASK 2.10C-6F-2: Layout Tombol Aksi Mobile Step 1 & Step 2 (< 640px)
   Susunan 1 Kolom Vertikal, Lebar 100%, Tinggi Konsisten, Jarak Seragam
   ========================================================================== */
@media (max-width: 639.98px) {
  #step1-footer-actions,
  #step2-footer-actions,
  .product-form-footer-actions {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    justify-content: flex-start !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    gap: 0.625rem !important; /* 10px vertical gap seragam */
    padding: 0.75rem !important;
  }

  /* Step 2 Right Container (Simpan Draf + Simpan Produk) di Mobile */
  #step2-footer-actions > div:last-child {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    gap: 0.625rem !important; /* 10px vertical gap seragam */
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Seluruh Tombol Aksi Step 1 dan Step 2 di Layar Mobile:
     Lebar Penuh (100%), Tinggi Konsisten (42px), Teks & Ikon Rata Tengah */
  #step1-footer-actions #btn-step-1-cancel,
  #step1-footer-actions #btn-step-1-next,
  #step2-footer-actions #btn-step-2-prev,
  #step2-footer-actions #btn-save-draft,
  #step2-footer-actions #btn-submit-product,
  .product-form-footer-actions #btn-step-1-cancel,
  .product-form-footer-actions #btn-step-1-next,
  .product-form-footer-actions #btn-step-2-prev,
  .product-form-footer-actions #btn-save-draft,
  .product-form-footer-actions #btn-submit-product {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 100% !important;
    min-width: 100% !important;
    max-width: 100% !important;
    height: 2.625rem !important; /* 42px tinggi konsisten */
    min-height: 2.625rem !important;
    box-sizing: border-box !important;
    text-align: center !important;
    margin: 0 !important;
    border-radius: 0.375rem !important; /* rounded-md */
  }

  /* Pastikan konten di dalam tombol (ikon dan teks) rata tengah */
  #step1-footer-actions button span,
  #step1-footer-actions button i,
  #step2-footer-actions button span,
  #step2-footer-actions button i {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
}
`;

css += '\n' + cssAddition.trim() + '\n';
fs.writeFileSync(cssPath, css, 'utf8');
console.log('3. Appended Task 2.10C-6F-2 mobile layout CSS to css/admin.css');

console.log('SUCCESS: All Task 6F-2 changes applied.');
