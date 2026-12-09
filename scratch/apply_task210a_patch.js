const fs = require('fs');

let code = fs.readFileSync('js/product-form.js', 'utf8');

// 1. TASK 5: Remove border-t border-slate-100 from #section-product-affiliate-commission
const target1 = '<div class="border-t border-slate-100 pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4" id="section-product-affiliate-commission">';
const replacement1 = '<div class="pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4" id="section-product-affiliate-commission">';

if (!code.includes(target1)) {
  console.error('Target 1 not found!');
  process.exit(1);
}
code = code.replace(target1, replacement1);
console.log('Patch 1 applied: Task 5 affiliate border removed.');

// 2. TASK 2 & 3: Move preview-scoped-modal-root-mob to be inside mobile-preview-sheet directly
const target2OldScoped = `            <!-- Card Preview Box -->
            <div id="preview-card-outer-wrapper-mob" class="w-full max-w-[260px] flex flex-col items-center justify-center transition-colors">
              <div class="w-full max-w-[260px] relative overflow-hidden">
                <div id="mobile-card-preview-container">
                  <!-- Rendered dynamically -->
                </div>
                <!-- Scoped Preview Simulation Modal (Mobile Scoped inside Preview Container) -->
                <div id="preview-scoped-modal-root-mob" class="absolute inset-0 z-[100] hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs">
                  <!-- Rendered dynamically -->
                </div>
              </div>
            </div>`;

const target2CleanCard = `            <!-- Card Preview Box -->
            <div id="preview-card-outer-wrapper-mob" class="w-full max-w-[260px] flex flex-col items-center justify-center transition-colors">
              <div class="w-full max-w-[260px] relative overflow-hidden">
                <div id="mobile-card-preview-container">
                  <!-- Rendered dynamically -->
                </div>
              </div>
            </div>`;

// Check with \r\n and \n
const normalize = str => str.replace(/\r\n/g, '\n');
if (normalize(code).includes(normalize(target2OldScoped))) {
  // Find exact in code
  const isCrlf = code.includes('\r\n');
  const target2 = isCrlf ? target2OldScoped.replace(/\n/g, '\r\n') : target2OldScoped.replace(/\r\n/g, '\n');
  const replacement2 = isCrlf ? target2CleanCard.replace(/\n/g, '\r\n') : target2CleanCard.replace(/\r\n/g, '\n');
  code = code.replace(target2, replacement2);
  console.log('Patch 2a applied: preview-scoped-modal-root-mob removed from 260px wrapper.');
} else {
  console.error('Target 2a not found!');
  process.exit(1);
}

// 2b. Add preview-scoped-modal-root-mob to the end of #mobile-preview-sheet
const target2SheetEndOld = `              <!-- Pinned Footer Section Mobile (Di Bawah Accordion) -->
              <div class="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                <!-- Tombol Gunakan Desain Bawaan Mobile -->
                <button type="button" id="btn-apply-default-card-design-mob" class="w-full py-1.5 px-3 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-normal transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98" title="Terapkan konfigurasi desain bawaan untuk model kartu ini">
                  <i class="bi bi-arrow-counterclockwise text-slate-500"></i>
                  <span>Gunakan Desain Bawaan</span>
                </button>

                <!-- Checkbox Gunakan Sebagai Default Mobile -->
                <label class="flex items-center gap-2 text-[11px] font-normal text-emerald-800 cursor-pointer select-none">
                  <input type="checkbox" id="cfg-save-as-default-toggle-mob" class="w-3.5 h-3.5 text-emerald-600 rounded cursor-pointer" />
                  <span id="label-save-as-default-mob">Gunakan Sebagai Default (\${primaryState.card_variant === 'B' ? 'Kartu Minimalis' : (primaryState.card_variant === 'C' ? 'Kartu Detail' : 'Kartu Klasik')})</span>
                </label>

                <!-- Tombol Batal & Simpan Perubahan Mobile -->
                <div class="flex items-center gap-2 w-full pt-0.5">
                  <button type="button" id="btn-cancel-card-design-mob" class="w-1/3 py-2 px-2.5 border border-slate-300 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal transition flex items-center justify-center gap-1 shadow-2xs cursor-pointer active:scale-98" title="Batalkan perubahan desain ke kondisi awal sesi">
                    <span>Batal</span>
                  </button>
                  <button type="button" id="btn-save-card-design-mob" class="btn-primary-brand flex-1 py-2 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-normal transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-98">
                    <i class="bi bi-check-lg"></i>
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>





        </div>`;

const target2SheetEndNew = `              <!-- Pinned Footer Section Mobile (Di Bawah Accordion) -->
              <div class="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                <!-- Tombol Gunakan Desain Bawaan Mobile -->
                <button type="button" id="btn-apply-default-card-design-mob" class="w-full py-1.5 px-3 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-normal transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98" title="Terapkan konfigurasi desain bawaan untuk model kartu ini">
                  <i class="bi bi-arrow-counterclockwise text-slate-500"></i>
                  <span>Gunakan Desain Bawaan</span>
                </button>

                <!-- Checkbox Gunakan Sebagai Default Mobile -->
                <label class="flex items-center gap-2 text-[11px] font-normal text-emerald-800 cursor-pointer select-none">
                  <input type="checkbox" id="cfg-save-as-default-toggle-mob" class="w-3.5 h-3.5 text-emerald-600 rounded cursor-pointer" />
                  <span id="label-save-as-default-mob">Gunakan Sebagai Default (\${primaryState.card_variant === 'B' ? 'Kartu Minimalis' : (primaryState.card_variant === 'C' ? 'Kartu Detail' : 'Kartu Klasik')})</span>
                </label>

                <!-- Tombol Batal & Simpan Perubahan Mobile -->
                <div class="flex items-center gap-2 w-full pt-0.5">
                  <button type="button" id="btn-cancel-card-design-mob" class="w-1/3 py-2 px-2.5 border border-slate-300 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal transition flex items-center justify-center gap-1 shadow-2xs cursor-pointer active:scale-98" title="Batalkan perubahan desain ke kondisi awal sesi">
                    <span>Batal</span>
                  </button>
                  <button type="button" id="btn-save-card-design-mob" class="btn-primary-brand flex-1 py-2 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-normal transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-98">
                    <i class="bi bi-check-lg"></i>
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Scoped Preview Simulation Modal for Mobile (covers the whole mobile sheet) -->
          <div id="preview-scoped-modal-root-mob" class="absolute inset-0 z-[100] hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs">
            <!-- Rendered dynamically -->
          </div>
        </div>`;

if (normalize(code).includes(normalize(target2SheetEndOld))) {
  const isCrlf = code.includes('\r\n');
  const targetEnd = isCrlf ? target2SheetEndOld.replace(/\n/g, '\r\n') : target2SheetEndOld.replace(/\r\n/g, '\n');
  const replacementEnd = isCrlf ? target2SheetEndNew.replace(/\n/g, '\r\n') : target2SheetEndNew.replace(/\r\n/g, '\n');
  code = code.replace(targetEnd, replacementEnd);
  console.log('Patch 2b applied: preview-scoped-modal-root-mob added to end of mobile-preview-sheet.');
} else {
  console.error('Target 2b not found!');
  process.exit(1);
}

// 3. TASK 2 & 3: Ensure spec and size guide drawer sheets have max-w-[260px] mx-auto so they stay 260px wide
const specTarget = '<div class="spec-drawer-sheet relative z-10 w-full max-h-[85%] bg-white rounded-t-xl rounded-b-none shadow-2xl border-t border-slate-200 transform translate-y-0 transition-transform duration-300 ease-out flex flex-col overflow-hidden"';
const specReplace = '<div class="spec-drawer-sheet relative z-10 w-full max-w-[260px] mx-auto max-h-[85%] bg-white rounded-t-xl rounded-b-none shadow-2xl border-t border-slate-200 transform translate-y-0 transition-transform duration-300 ease-out flex flex-col overflow-hidden"';
if (code.includes(specTarget)) {
  code = code.replace(specTarget, specReplace);
  console.log('Patch 3a applied: spec-drawer-sheet given max-w-[260px] mx-auto.');
} else {
  console.error('Spec target not found!');
  process.exit(1);
}

const sizeTarget = '<div class="size-guide-drawer-sheet relative z-10 w-full max-h-[85%] bg-white rounded-t-xl rounded-b-none shadow-2xl border-t border-slate-200 transform translate-y-0 transition-transform duration-300 ease-out flex flex-col overflow-hidden"';
const sizeReplace = '<div class="size-guide-drawer-sheet relative z-10 w-full max-w-[260px] mx-auto max-h-[85%] bg-white rounded-t-xl rounded-b-none shadow-2xl border-t border-slate-200 transform translate-y-0 transition-transform duration-300 ease-out flex flex-col overflow-hidden"';
if (code.includes(sizeTarget)) {
  code = code.replace(sizeTarget, sizeReplace);
  console.log('Patch 3b applied: size-guide-drawer-sheet given max-w-[260px] mx-auto.');
} else {
  console.error('Size guide target not found!');
  process.exit(1);
}

// 4. TASK 2: Add preview-scoped-modal-card class and card click protection to showPreviewTestModal
const modalCardTargetOld = `<div class="bg-white rounded-xl shadow-xl max-w-[270px] w-full p-4 text-center space-y-2.5 border border-slate-100 relative animate-modal-pop pointer-events-auto">`;
const modalCardTargetNew = `<div class="preview-scoped-modal-card bg-white rounded-xl shadow-xl max-w-[270px] w-full p-4 text-center space-y-2.5 border border-slate-100 relative animate-modal-pop pointer-events-auto">`;
if (code.includes(modalCardTargetOld)) {
  code = code.replace(modalCardTargetOld, modalCardTargetNew);
  console.log('Patch 4a applied: preview-scoped-modal-card class added to modal HTML.');
} else {
  console.error('Modal card target not found!');
  process.exit(1);
}

// Ensure click inside card doesn't close modal, and click on root closes modal
const modalRootClickOld = `      root.onclick = (e) => {
        if (e.target === root) roots.forEach(r => r.classList.add('hidden'));
      };`;
const modalRootClickNew = `      const modalCardEl = root.querySelector('.preview-scoped-modal-card');
      if (modalCardEl) {
        modalCardEl.onclick = (e) => {
          e.stopPropagation();
        };
      }
      root.onclick = (e) => {
        if (e.target === root || e.target.classList.contains('preview-scoped-modal-overlay') || e.target.id === 'preview-scoped-modal-root' || e.target.id === 'preview-scoped-modal-root-mob') {
          e.preventDefault();
          e.stopPropagation();
          roots.forEach(r => r.classList.add('hidden'));
        }
      };`;
if (normalize(code).includes(normalize(modalRootClickOld))) {
  const isCrlf = code.includes('\r\n');
  const targetClick = isCrlf ? modalRootClickOld.replace(/\n/g, '\r\n') : modalRootClickOld.replace(/\r\n/g, '\n');
  const replaceClick = isCrlf ? modalRootClickNew.replace(/\n/g, '\r\n') : modalRootClickNew.replace(/\r\n/g, '\n');
  code = code.replace(targetClick, replaceClick);
  console.log('Patch 4b applied: modal root click dismissal updated.');
} else {
  console.error('Modal root click target not found!');
  process.exit(1);
}

// 5. TASK 3: Sheet-level click listener on mobileSheet for Shopee drawer dismissal
const sheetListenerOld = `    if (btnFabLivePreview) btnFabLivePreview.addEventListener('click', openMobilePreview);
    if (btnCloseMobilePreview) btnCloseMobilePreview.addEventListener('click', closeMobilePreview);
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobilePreview);`;

const sheetListenerNew = `    if (btnFabLivePreview) btnFabLivePreview.addEventListener('click', openMobilePreview);
    if (btnCloseMobilePreview) btnCloseMobilePreview.addEventListener('click', closeMobilePreview);
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobilePreview);

    // TASK 3: Klik di luar konten nested drawer Beli/Keranjang (di dalam area preview detail produk) hanya menutup nested drawer
    if (mobileSheet) {
      mobileSheet.addEventListener('click', function handleMobileSheetNestedClick(e) {
        if (previewTestState && previewTestState.isDrawerOpen) {
          if (e.target.closest('.mini-pdp-drawer-sheet') || e.target.closest('.btn-preview-buy-now') || e.target.closest('.btn-preview-cart-trigger') || e.target.closest('#btn-close-mobile-preview')) {
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          closeShopeeCheckoutDrawer();
        }
      });
    }`;

if (normalize(code).includes(normalize(sheetListenerOld))) {
  const isCrlf = code.includes('\r\n');
  const targetL = isCrlf ? sheetListenerOld.replace(/\n/g, '\r\n') : sheetListenerOld.replace(/\r\n/g, '\n');
  const replaceL = isCrlf ? sheetListenerNew.replace(/\n/g, '\r\n') : sheetListenerNew.replace(/\r\n/g, '\n');
  code = code.replace(targetL, replaceL);
  console.log('Patch 5 applied: mobileSheet nested drawer click listener added.');
} else {
  console.error('Sheet listener target not found!');
  process.exit(1);
}

// 6. TASK 4: syncStateFromDOM for custom_specs (reset to empty array if all rows deleted)
const syncSpecsOld = `    const specRows = document.querySelectorAll('#custom-specs-tbody tr.custom-spec-row');
    if (specRows && specRows.length > 0) {
      const list = [];
      specRows.forEach(tr => {
        const titleInp = tr.querySelector('.input-spec-title');
        const valInp = tr.querySelector('.input-spec-value');
        const title = titleInp ? titleInp.value.trim() : '';
        const val = valInp ? valInp.value.trim() : '';
        if (title || val) {
          list.push({ title, value: val });
          if (title.toLowerCase() === 'asal produk') {
            primaryState.product_origin = val;
          } else if (title.toLowerCase() === 'sku induk') {
            primaryState.sku = val;
          }
        }
      });
      primaryState.custom_specs = list;
    }`;

const syncSpecsNew = `    const specRows = document.querySelectorAll('#custom-specs-tbody tr.custom-spec-row');
    const list = [];
    if (specRows && specRows.length > 0) {
      specRows.forEach(tr => {
        const titleInp = tr.querySelector('.input-spec-title');
        const valInp = tr.querySelector('.input-spec-value');
        const title = titleInp ? titleInp.value.trim() : '';
        const val = valInp ? valInp.value.trim() : '';
        if (title || val) {
          list.push({ title, value: val });
          if (title.toLowerCase() === 'asal produk') {
            primaryState.product_origin = val;
          } else if (title.toLowerCase() === 'sku induk') {
            primaryState.sku = val;
          }
        }
      });
    }
    primaryState.custom_specs = list;`;

if (normalize(code).includes(normalize(syncSpecsOld))) {
  const isCrlf = code.includes('\r\n');
  const targetSync = isCrlf ? syncSpecsOld.replace(/\n/g, '\r\n') : syncSpecsOld.replace(/\r\n/g, '\n');
  const replaceSync = isCrlf ? syncSpecsNew.replace(/\n/g, '\r\n') : syncSpecsNew.replace(/\r\n/g, '\n');
  code = code.replace(targetSync, replaceSync);
  console.log('Patch 6 applied: syncStateFromDOM custom_specs reset handled.');
} else {
  console.error('Sync specs target not found!');
  process.exit(1);
}

// 7. TASK 4: Validation for custom_specs on handleFormSubmit
const validationTargetOld = `    if (!cleanDescText) {
      addError('Deskripsi produk wajib diisi.', document.getElementById('editor-prod-desc') || document.getElementById('input-prod-desc') || document.getElementById('card-step2-description'));
    }`;

const validationTargetNew = `    if (!cleanDescText) {
      addError('Deskripsi produk wajib diisi.', document.getElementById('editor-prod-desc') || document.getElementById('input-prod-desc') || document.getElementById('card-step2-description'));
    }

    // Validasi Atribut & Keterangan Spesifikasi Tambahan (Jika terdapat baris spesifikasi)
    const activeSpecRows = document.querySelectorAll('#custom-specs-tbody tr.custom-spec-row');
    if (activeSpecRows && activeSpecRows.length > 0) {
      activeSpecRows.forEach((tr) => {
        const titleInp = tr.querySelector('.input-spec-title');
        const valInp = tr.querySelector('.input-spec-value');
        const titleVal = titleInp ? titleInp.value.trim() : '';
        const descVal = valInp ? valInp.value.trim() : '';
        if (!titleVal) {
          addError('Judul spesifikasi wajib diisi.', titleInp);
          if (titleInp) titleInp.classList.add('border-red-500');
        } else if (titleInp) {
          titleInp.classList.remove('border-red-500');
        }
        if (!descVal) {
          addError('Keterangan spesifikasi wajib diisi.', valInp);
          if (valInp) valInp.classList.add('border-red-500');
        } else if (valInp) {
          valInp.classList.remove('border-red-500');
        }
      });
    }`;

if (normalize(code).includes(normalize(validationTargetOld))) {
  const isCrlf = code.includes('\r\n');
  const targetVal = isCrlf ? validationTargetOld.replace(/\n/g, '\r\n') : validationTargetOld.replace(/\r\n/g, '\n');
  const replaceVal = isCrlf ? validationTargetNew.replace(/\n/g, '\r\n') : validationTargetNew.replace(/\r\n/g, '\n');
  code = code.replace(targetVal, replaceVal);
  console.log('Patch 7 applied: custom_specs validation added to handleFormSubmit.');
} else {
  console.error('Validation target not found!');
  process.exit(1);
}

fs.writeFileSync('js/product-form.js', code, 'utf8');
console.log('ALL PATCHES APPLIED TO js/product-form.js SUCCESSFULLY!');
