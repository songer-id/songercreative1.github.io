const fs = require('fs');

const pfPath = 'js/product-form.js';
let pf = fs.readFileSync(pfPath, 'utf8');
const isCRLF = pf.includes('\r\n');
if (isCRLF) {
  pf = pf.replace(/\r\n/g, '\n');
}

// 1. Revert cardAccordionState definition & reset
pf = pf.replace(
`    cardAccordionState = {
      frame: true,
      'text-info': false,
      badge: false,
      promo: false,
      footer: true,
      others: true
    };`,
`    cardAccordionState = {
      frame: true,
      'text-info': false,
      badge: false,
      promo: false,
      footer: true
    };`
);

pf = pf.replace(
`  let cardAccordionState = {
    frame: true,
    'text-info': false,
    badge: false,
    promo: false,
    footer: true,
    others: true
  };`,
`  let cardAccordionState = {
    frame: true,
    'text-info': false,
    badge: false,
    promo: false,
    footer: true
  };`
);

pf = pf.replace(
`    const groups = ['frame', 'text-info', 'badge', 'promo', 'footer', 'others'];`,
`    const groups = ['frame', 'text-info', 'badge', 'promo', 'footer'];`
);

// 2. Remove section-step1-input8-others from Step 1 markup
const s1Start = '                    <!-- Input 8: Lainnya (Atribut Spesifikasi Tambahan & SKU) -->';
const s1Idx = pf.indexOf(s1Start);
if (s1Idx === -1) {
  console.error('s1Start not found');
  process.exit(1);
}

const s1Next = '                  </div>\n                </div>\n\n              </div>\n\n              <!-- TOMBOL AKSI BAWAH STEP 1 -->';
const s1NextIdx = pf.indexOf(s1Next, s1Idx);
if (s1NextIdx === -1) {
  console.error('s1Next not found');
  process.exit(1);
}

// Cut out the section
pf = pf.substring(0, s1Idx) + pf.substring(s1NextIdx);

// 3. Restore Step 2 Card 6: Kondisi, SKU Induk, Barcode (3 columns)
const card6TopOld = `            <!-- Kondisi & Barcode -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label for="input-prod-condition" class="block text-xs font-bold text-slate-800 mb-1">Kondisi Produk:</label>`;

const card6TopNew = `            <!-- Kondisi, SKU Induk, Barcode -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-1">
              <div>
                <label for="input-prod-condition" class="block text-xs font-bold text-slate-800 mb-1">Kondisi Produk:</label>`;

if (!pf.includes(card6TopOld)) {
  console.error('card6TopOld not found');
  process.exit(1);
}
pf = pf.replace(card6TopOld, card6TopNew);

// Restore SKU input in Card 6 before barcode
const card6BarcodeOld = `              <div>
                <label for="input-prod-barcode" class="block text-xs font-bold text-slate-800 mb-1">Barcode / EAN (Opsional):</label>
                <input type="text" id="input-prod-barcode"`;

const card6BarcodeNew = `              <div>
                <label for="input-prod-sku" class="block text-xs font-bold text-slate-800 mb-1">SKU Induk (Opsional):</label>
                <input type="text" id="input-prod-sku" value="\${escapeHtml(primaryState.sku || '')}" placeholder="SKU-XXXX" class="w-full px-3 py-2 rounded-md border border-slate-300 text-xs font-mono outline-none" />
              </div>

              <div>
                <label for="input-prod-barcode" class="block text-xs font-bold text-slate-800 mb-1">Barcode / EAN (Opsional):</label>
                <input type="text" id="input-prod-barcode"`;

if (!pf.includes(card6BarcodeOld)) {
  console.error('card6BarcodeOld not found');
  process.exit(1);
}
pf = pf.replace(card6BarcodeOld, card6BarcodeNew);

// 4. Restore Custom Specs Table below Pre-Order (PO) in Card 6
const poOld = `                <div id="container-preorder-days" class="\${primaryState.is_preorder ? 'block' : 'hidden'} pl-1">
                  <label for="input-preorder-days" class="block text-xs font-bold text-slate-800 mb-1">Estimasi Waktu Pre-Order (Hari):</label>
                  <div class="flex items-center gap-2 max-w-[200px]">
                    <input
                      type="number"
                      id="input-preorder-days"
                      min="1"
                      max="90"
                      value="\${primaryState.preorder_days || 7}"
                      class="w-full h-9 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-bold outline-none focus:border-[var(--color-primary)]"
                    />
                    <span class="text-xs text-slate-500 font-semibold">Hari</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        \`}

        <!-- CARD 7: LAINNYA (GATED) -->`;

const poNew = `                <div id="container-preorder-days" class="\${primaryState.is_preorder ? 'block' : 'hidden'} pl-1">
                  <label for="input-preorder-days" class="block text-xs font-bold text-slate-800 mb-1">Estimasi Waktu Pre-Order (Hari):</label>
                  <div class="flex items-center gap-2 max-w-[200px]">
                    <input
                      type="number"
                      id="input-preorder-days"
                      min="1"
                      max="90"
                      value="\${primaryState.preorder_days || 7}"
                      class="w-full h-9 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-bold outline-none focus:border-[var(--color-primary)]"
                    />
                    <span class="text-xs text-slate-500 font-semibold">Hari</span>
                  </div>
                </div>
              </div>

              <!-- Tabel Atribut & Spesifikasi Tambahan Manual Seller -->
              <div class="pt-1">
                \${renderCustomSpecsTableHtml()}
              </div>

            </div>
          </div>
        \`}

        <!-- CARD 7: LAINNYA (GATED) -->`;

if (!pf.includes(poOld)) {
  console.error('poOld not found');
  process.exit(1);
}
pf = pf.replace(poOld, poNew);

// 5. Remove Step 1 validation in goToStep(2)
const s1ValOld = `        // Validasi Atribut & Keterangan Spesifikasi Tambahan di Step 1
        const activeSpecRows = document.querySelectorAll('#custom-specs-tbody tr.custom-spec-row');
        if (activeSpecRows && activeSpecRows.length > 0) {
          activeSpecRows.forEach((tr) => {
            const titleInp = tr.querySelector('.input-spec-title');
            const valInp = tr.querySelector('.input-spec-value');
            const titleVal = titleInp ? titleInp.value.trim() : '';
            const descVal = valInp ? valInp.value.trim() : '';
            if (!titleVal) {
              addS1Error('Judul spesifikasi wajib diisi.', titleInp);
              if (titleInp) titleInp.classList.add('border-red-500');
            } else if (titleInp) {
              titleInp.classList.remove('border-red-500');
            }
            if (!descVal) {
              addS1Error('Keterangan spesifikasi wajib diisi.', valInp);
              if (valInp) valInp.classList.add('border-red-500');
            } else if (valInp) {
              valInp.classList.remove('border-red-500');
            }
          });
        }

        if (s1Errors.length > 0) {`;

const s1ValNew = `        if (s1Errors.length > 0) {`;

if (!pf.includes(s1ValOld)) {
  console.error('s1ValOld not found');
  process.exit(1);
}
pf = pf.replace(s1ValOld, s1ValNew);

// 6. Restore SKU input listener in bindStep2InteractiveEvents
const skuStep2Old = `      // SKU Induk dikelola di Step 1 Lainnya
      // Tombol Aksi Bawah & Subnav Step 2: Kembali ke Step 1`;

const skuStep2New = `      const inpSku = document.getElementById('input-prod-sku');
      if (inpSku) {
        inpSku.oninput = (e) => {
          primaryState.sku = e.target.value.trim();
          updateProductCardLivePreview();
        };
      }

      // Tombol Aksi Bawah & Subnav Step 2: Kembali ke Step 1`;

if (!pf.includes(skuStep2Old)) {
  console.error('skuStep2Old not found');
  process.exit(1);
}
pf = pf.replace(skuStep2Old, skuStep2New);

// 7. Restore bindCustomSpecsEvents in bindStep2InteractiveEvents
const bindCustomSpecsOld = `      // bindCustomSpecsEvents dikelola di Step 1 Lainnya`;
const bindCustomSpecsNew = `      bindCustomSpecsEvents();`;

if (!pf.includes(bindCustomSpecsOld)) {
  console.error('bindCustomSpecsOld not found');
  process.exit(1);
}
pf = pf.replace(bindCustomSpecsOld, bindCustomSpecsNew);

// 8. Remove Step 1 listener from bindFormEvents
const bindFormEventsStep1Old = `    // Step 1 Lainnya: Bind Atribut & Spesifikasi Tambahan dan SKU
    bindCustomSpecsEvents();
    const s1SkuInp = document.getElementById('input-prod-sku');
    if (s1SkuInp) {
      s1SkuInp.addEventListener('input', (e) => {
        primaryState.sku = e.target.value.trim();
        if (typeof saveDraftToStorage === 'function') saveDraftToStorage();
      });
    }

    // Radio Jenis Produk (Fisik vs Non Fisik)`;

const bindFormEventsStep1New = `    // Radio Jenis Produk (Fisik vs Non Fisik)`;

if (!pf.includes(bindFormEventsStep1Old)) {
  console.error('bindFormEventsStep1Old not found');
  process.exit(1);
}
pf = pf.replace(bindFormEventsStep1Old, bindFormEventsStep1New);

if (isCRLF) {
  pf = pf.replace(/\n/g, '\r\n');
}

fs.writeFileSync(pfPath, pf, 'utf8');
console.log('SUCCESS: Reverted Task 2.10C-1 accurately in js/product-form.js');
