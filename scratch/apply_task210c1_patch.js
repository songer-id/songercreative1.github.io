const fs = require('fs');

console.log('Testing Task 2.10C-1 patch application...');

function applyPatchToFile(filePath, patches) {
  let content = fs.readFileSync(filePath, 'utf8');
  const isCRLF = content.includes('\r\n');
  let normalized = content.replace(/\r\n/g, '\n');

  patches.forEach(({ name, target, replacement }) => {
    const normTarget = target.replace(/\r\n/g, '\n');
    const normRepl = replacement.replace(/\r\n/g, '\n');
    if (!normalized.includes(normTarget)) {
      console.error(`Target not found in ${filePath}: ${name}`);
      process.exit(1);
    }
    normalized = normalized.replace(normTarget, normRepl);
    console.log(`[PASS] Applied: ${name}`);
  });

  if (isCRLF) {
    normalized = normalized.replace(/\n/g, '\r\n');
  }
  fs.writeFileSync(filePath, normalized, 'utf8');
}

// 1. Patches for js/db.js
const dbPatches = [
  {
    name: 'dbTarget1 - createProduct sku & barcode',
    target: `        custom_specs: Array.isArray(productData.custom_specs) ? productData.custom_specs : [],
        size_guide: productData.size_guide || null,
        brand: productData.brand ? productData.brand.trim() : '',
        product_origin: productData.product_origin ? productData.product_origin.trim() : '',`,
    replacement: `        custom_specs: Array.isArray(productData.custom_specs) ? productData.custom_specs : [],
        size_guide: productData.size_guide || null,
        brand: productData.brand ? productData.brand.trim() : '',
        sku: productData.sku ? String(productData.sku).trim() : '',
        barcode: productData.barcode ? String(productData.barcode).trim() : '',
        product_origin: productData.product_origin ? productData.product_origin.trim() : '',`
  },
  {
    name: 'dbTarget2 - updateProduct sku & barcode',
    target: `        custom_specs: Array.isArray(productData.custom_specs) ? productData.custom_specs : (products[index].custom_specs || []),
        size_guide: productData.size_guide !== undefined ? productData.size_guide : (products[index].size_guide || null),
        brand: productData.brand !== undefined ? productData.brand.trim() : (products[index].brand || ''),
        product_origin: productData.product_origin !== undefined ? productData.product_origin.trim() : (products[index].product_origin || ''),`,
    replacement: `        custom_specs: Array.isArray(productData.custom_specs) ? productData.custom_specs : (products[index].custom_specs || []),
        size_guide: productData.size_guide !== undefined ? productData.size_guide : (products[index].size_guide || null),
        brand: productData.brand !== undefined ? productData.brand.trim() : (products[index].brand || ''),
        sku: productData.sku !== undefined ? String(productData.sku).trim() : (products[index].sku || ''),
        barcode: productData.barcode !== undefined ? String(productData.barcode).trim() : (products[index].barcode || ''),
        product_origin: productData.product_origin !== undefined ? productData.product_origin.trim() : (products[index].product_origin || ''),`
  }
];

// 2. Patches for js/product-form.js
const pfPatches = [
  {
    name: 'pfTargetA - resetFormState initialize sku, barcode, custom_specs',
    target: `    primaryState = {
      name: '',
      brand: '',
      product_origin: '',
      warranty_unit: 'Tidak Ada Garansi',`,
    replacement: `    primaryState = {
      name: '',
      brand: '',
      product_origin: '',
      sku: '',
      barcode: '',
      custom_specs: [],
      warranty_unit: 'Tidak Ada Garansi',`
  },
  {
    name: 'pfTargetB - getNormalizedProductStateSnapshot include sku and barcode',
    target: `        custom_labels: Array.isArray(primaryState.custom_labels) ? primaryState.custom_labels : [],
        custom_specs: Array.isArray(primaryState.custom_specs) ? primaryState.custom_specs : [],
        size_guide: primaryState.size_guide ? JSON.stringify(primaryState.size_guide) : null,`,
    replacement: `        sku: primaryState.sku || '',
        barcode: primaryState.barcode || '',
        custom_labels: Array.isArray(primaryState.custom_labels) ? primaryState.custom_labels : [],
        custom_specs: Array.isArray(primaryState.custom_specs) ? primaryState.custom_specs : [],
        size_guide: primaryState.size_guide ? JSON.stringify(primaryState.size_guide) : null,`
  },
  {
    name: 'pfTargetC - hasAnyNewProductData include sku and custom_specs values',
    target: `    if (Array.isArray(primaryState.custom_labels) && primaryState.custom_labels.some(l => l && l.trim())) return true;
    if (Array.isArray(primaryState.custom_specs) && primaryState.custom_specs.some(s => s && (s.title?.trim() || s.desc?.trim()))) return true;`,
    replacement: `    if (primaryState.sku && primaryState.sku.trim() !== '') return true;
    if (Array.isArray(primaryState.custom_labels) && primaryState.custom_labels.some(l => l && l.trim())) return true;
    if (Array.isArray(primaryState.custom_specs) && primaryState.custom_specs.some(s => s && (s.title?.trim() || s.desc?.trim() || s.value?.trim()))) return true;`
  },
  {
    name: 'pfTargetD - cardAccordionState include others',
    target: `  let cardAccordionState = {
    frame: true,
    'text-info': false,
    badge: false,
    promo: false,
    footer: true
  };`,
    replacement: `  let cardAccordionState = {
    frame: true,
    'text-info': false,
    badge: false,
    promo: false,
    footer: true,
    others: true
  };`
  },
  {
    name: 'pfTargetE - syncCardAccordionDOM include others group',
    target: `    const groups = ['frame', 'text-info', 'badge', 'promo', 'footer'];`,
    replacement: `    const groups = ['frame', 'text-info', 'badge', 'promo', 'footer', 'others'];`
  },
  {
    name: 'pfTargetF - Step 1 Markup add section-step1-input8-others',
    target: `                            <div id="error-card-footer-2-icon-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>`,
    replacement: `                            <div id="error-card-footer-2-icon-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Input 8: Lainnya (Atribut Spesifikasi Tambahan & SKU) -->
                    <div id="section-step1-input8-others" class="space-y-4">
                      <hr class="border-slate-100" />
                      <div id="accordion-group-others" class="border border-slate-200 rounded-lg overflow-hidden bg-white">
                        <button type="button" id="btn-accordion-others" aria-expanded="\${Boolean(cardAccordionState.others)}" aria-controls="accordion-body-others" class="card-accordion-trigger w-full flex items-center justify-between px-3 py-2.5 bg-slate-50/70 hover:bg-slate-100/80 transition cursor-pointer text-left select-none" data-group="others">
                          <span class="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <i class="bi bi-sliders text-emerald-600"></i>
                            <span>Lainnya</span>
                            <span class="text-[10px] font-normal text-slate-500 ml-1">Atribut Spesifikasi & SKU</span>
                          </span>
                          <i id="accordion-icon-others" class="bi bi-chevron-down text-slate-400 text-xs transition-transform duration-200 \${cardAccordionState.others ? 'rotate-180' : ''}"></i>
                        </button>
                        <div id="accordion-body-others" class="\${cardAccordionState.others ? '' : 'hidden'} p-3.5 border-t border-slate-100 space-y-4" role="region" aria-labelledby="btn-accordion-others">
                          <!-- Input SKU Induk -->
                          <div>
                            <div class="flex items-center justify-between mb-1.5">
                              <label for="input-prod-sku" class="block text-xs font-bold text-slate-800">SKU Induk (Opsional)</label>
                              <span class="text-[10px] text-slate-400 font-mono">Kode SKU produk</span>
                            </div>
                            <input
                              type="text"
                              id="input-prod-sku"
                              value="\${escapeHtml(primaryState.sku || '')}"
                              placeholder="Contoh: SKU-PROD-001"
                              class="w-full px-3 py-2 rounded-md border border-slate-300 text-xs font-mono outline-none focus:border-[var(--color-primary)] bg-white text-slate-800"
                            />
                          </div>

                          <!-- Tabel Atribut & Spesifikasi Tambahan Manual Seller -->
                          <div class="pt-1 border-t border-slate-100">
                            \${renderCustomSpecsTableHtml()}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>`
  },
  {
    name: 'pfTargetG - renderCustomSpecsTableHtml add datalist-spec-titles',
    target: `        <div class="mt-2.5">
          <button
            type="button"
            id="btn-add-spec-row"
            class="btn-add-spec-row btn-add-custom-spec-row px-3.5 py-1.5 rounded-md border border-dashed transition cursor-pointer text-xs font-bold flex items-center gap-1.5 bg-white hover:bg-slate-50 \${specs.length >= 10 ? 'opacity-40 cursor-not-allowed' : ''}"
            style="border-color: var(--color-primary); color: var(--color-primary);"
            \${specs.length >= 10 ? 'disabled' : ''}
          >
            <i class="bi bi-plus-lg"></i>
            <span>Tambah Baris Spesifikasi</span>
          </button>
        </div>
      </div>
    \`;
  }`,
    replacement: `        <div class="mt-2.5">
          <button
            type="button"
            id="btn-add-spec-row"
            class="btn-add-spec-row btn-add-custom-spec-row px-3.5 py-1.5 rounded-md border border-dashed transition cursor-pointer text-xs font-bold flex items-center gap-1.5 bg-white hover:bg-slate-50 \${specs.length >= 10 ? 'opacity-40 cursor-not-allowed' : ''}"
            style="border-color: var(--color-primary); color: var(--color-primary);"
            \${specs.length >= 10 ? 'disabled' : ''}
          >
            <i class="bi bi-plus-lg"></i>
            <span>Tambah Baris Spesifikasi</span>
          </button>
        </div>

        <datalist id="datalist-spec-titles">
          \${SPEC_TITLE_RECOMMENDATIONS.map(t => \`<option value="\${escapeHtml(t)}"></option>\`).join('')}
        </datalist>
      </div>
    \`;
  }`
  },
  {
    name: 'pfTargetH - Remove SKU from Step 2 Card 6',
    target: `            <!-- Kondisi, SKU Induk, Barcode -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-1">
              <div>
                <label for="input-prod-condition" class="block text-xs font-bold text-slate-800 mb-1">Kondisi Produk:</label>
                <!-- Accordion Input/Pilih Kondisi Produk -->
                <div class="relative w-full custom-select-group" id="wrapper-prod-condition">
                  <div class="relative flex items-center">
                    <input
                      type="text"
                      id="input-prod-condition"
                      readonly
                      class="w-full h-9 pl-3 pr-8 rounded-md border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 transition cursor-pointer select-none shadow-2xs"
                      placeholder="Input"
                      value="\${(() => {
                        const curCond = (primaryState.condition !== undefined && primaryState.condition !== null && primaryState.condition !== '') ? primaryState.condition : 'new';
                        if (curCond === 'used') return 'Pernah Dipakai / Bekas';
                        if (curCond === 'new') return 'Baru';
                        return '';
                      })()}"
                      autocomplete="off"
                    />
                    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400">
                      <i class="bi bi-chevron-down text-xs transition-transform duration-200" id="prod-condition-chevron"></i>
                    </div>
                  </div>

                  <!-- Native Select Tersembunyi (Kompatibilitas Form & Script) -->
                  <select id="select-prod-condition" class="hidden">
                    <option value="new" \${(primaryState.condition || 'new') === 'new' ? 'selected' : ''}>Baru</option>
                    <option value="used" \${primaryState.condition === 'used' ? 'selected' : ''}>Pernah Dipakai / Bekas</option>
                  </select>

                  <!-- Popover Dropdown Pilihan Kondisi -->
                  <div
                    id="prod-condition-popover"
                    class="absolute left-0 top-full mt-1 w-full bg-white border border-slate-200 rounded-md shadow-lg p-1 z-50 hidden select-none max-h-48 overflow-y-auto"
                    role="listbox"
                  >
                    <div
                      class="custom-prod-condition-item px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-[var(--color-primary)] cursor-pointer rounded transition flex items-center justify-between \${(primaryState.condition || 'new') === 'new' ? 'font-semibold is-selected bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : ''}"
                      data-value="new"
                      data-label="Baru"
                      role="option"
                    >
                      <span>Baru</span>
                      \${(primaryState.condition || 'new') === 'new' ? '<i class="bi bi-check2 text-xs text-[var(--color-primary)] font-bold"></i>' : ''}
                    </div>
                    <div
                      class="custom-prod-condition-item px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-[var(--color-primary)] cursor-pointer rounded transition flex items-center justify-between \${primaryState.condition === 'used' ? 'font-semibold is-selected bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : ''}"
                      data-value="used"
                      data-label="Pernah Dipakai / Bekas"
                      role="option"
                    >
                      <span>Pernah Dipakai / Bekas</span>
                      \${primaryState.condition === 'used' ? '<i class="bi bi-check2 text-xs text-[var(--color-primary)] font-bold"></i>' : ''}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label for="input-prod-sku" class="block text-xs font-bold text-slate-800 mb-1">SKU Induk (Opsional):</label>
                <input type="text" id="input-prod-sku" value="\${escapeHtml(primaryState.sku || '')}" placeholder="SKU-XXXX" class="w-full px-3 py-2 rounded-md border border-slate-300 text-xs font-mono outline-none" />
              </div>

              <div>
                <label for="input-prod-barcode" class="block text-xs font-bold text-slate-800 mb-1">Barcode / EAN (Opsional):</label>
                <input type="text" id="input-prod-barcode" value="\${escapeHtml(primaryState.barcode || '')}" placeholder="899..." class="w-full px-3 py-2 rounded-md border border-slate-300 text-xs font-mono outline-none" />
              </div>
            </div>`,
    replacement: `            <!-- Kondisi & Barcode -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label for="input-prod-condition" class="block text-xs font-bold text-slate-800 mb-1">Kondisi Produk:</label>
                <!-- Accordion Input/Pilih Kondisi Produk -->
                <div class="relative w-full custom-select-group" id="wrapper-prod-condition">
                  <div class="relative flex items-center">
                    <input
                      type="text"
                      id="input-prod-condition"
                      readonly
                      class="w-full h-9 pl-3 pr-8 rounded-md border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 transition cursor-pointer select-none shadow-2xs"
                      placeholder="Input"
                      value="\${(() => {
                        const curCond = (primaryState.condition !== undefined && primaryState.condition !== null && primaryState.condition !== '') ? primaryState.condition : 'new';
                        if (curCond === 'used') return 'Pernah Dipakai / Bekas';
                        if (curCond === 'new') return 'Baru';
                        return '';
                      })()}"
                      autocomplete="off"
                    />
                    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400">
                      <i class="bi bi-chevron-down text-xs transition-transform duration-200" id="prod-condition-chevron"></i>
                    </div>
                  </div>

                  <!-- Native Select Tersembunyi (Kompatibilitas Form & Script) -->
                  <select id="select-prod-condition" class="hidden">
                    <option value="new" \${(primaryState.condition || 'new') === 'new' ? 'selected' : ''}>Baru</option>
                    <option value="used" \${primaryState.condition === 'used' ? 'selected' : ''}>Pernah Dipakai / Bekas</option>
                  </select>

                  <!-- Popover Dropdown Pilihan Kondisi -->
                  <div
                    id="prod-condition-popover"
                    class="absolute left-0 top-full mt-1 w-full bg-white border border-slate-200 rounded-md shadow-lg p-1 z-50 hidden select-none max-h-48 overflow-y-auto"
                    role="listbox"
                  >
                    <div
                      class="custom-prod-condition-item px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-[var(--color-primary)] cursor-pointer rounded transition flex items-center justify-between \${(primaryState.condition || 'new') === 'new' ? 'font-semibold is-selected bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : ''}"
                      data-value="new"
                      data-label="Baru"
                      role="option"
                    >
                      <span>Baru</span>
                      \${(primaryState.condition || 'new') === 'new' ? '<i class="bi bi-check2 text-xs text-[var(--color-primary)] font-bold"></i>' : ''}
                    </div>
                    <div
                      class="custom-prod-condition-item px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-[var(--color-primary)] cursor-pointer rounded transition flex items-center justify-between \${primaryState.condition === 'used' ? 'font-semibold is-selected bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : ''}"
                      data-value="used"
                      data-label="Pernah Dipakai / Bekas"
                      role="option"
                    >
                      <span>Pernah Dipakai / Bekas</span>
                      \${primaryState.condition === 'used' ? '<i class="bi bi-check2 text-xs text-[var(--color-primary)] font-bold"></i>' : ''}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label for="input-prod-barcode" class="block text-xs font-bold text-slate-800 mb-1">Barcode / EAN (Opsional):</label>
                <input type="text" id="input-prod-barcode" value="\${escapeHtml(primaryState.barcode || '')}" placeholder="899..." class="w-full px-3 py-2 rounded-md border border-slate-300 text-xs font-mono outline-none" />
              </div>
            </div>`
  },
  {
    name: 'pfTargetI - Remove custom specs table from Step 2 Card 6',
    target: `              <!-- Tabel Atribut & Spesifikasi Tambahan Manual Seller -->
              <div class="pt-1">
                \${renderCustomSpecsTableHtml()}
              </div>
            </div>
          </div>
        \`}

        <!-- CARD 7: LAINNYA (GATED) -->`,
    replacement: `            </div>
          </div>
        \`}

        <!-- CARD 7: LAINNYA (GATED) -->`
  },
  {
    name: 'pfTargetJ - goToStep validation for custom specs in Step 1',
    target: `        if (primaryState.card_variant !== 'B' && primaryState.show_badge === true) {
          const input1 = document.getElementById('input-custom-label-1');
          const input2 = document.getElementById('input-custom-label-2');
          const wrapper2 = document.getElementById('wrapper-custom-label-2');
          const isLabel2Visible = wrapper2 ? !wrapper2.classList.contains('hidden') : false;

          const l1 = (input1?.value || primaryState.custom_labels?.[0] || '').trim();
          const l2 = (isLabel2Visible && input2 ? input2.value : (isLabel2Visible ? (primaryState.custom_labels?.[1] || '') : '')).trim();

          if (!l1) {
            addS1Error('Label 1 wajib diisi jika Tambahkan Label Khusus diaktifkan.', input1);
          }

          if (l1 && l2 && l1.toLowerCase() === l2.toLowerCase()) {
            addS1Error('Label tidak boleh sama.', input2);
          }
        }`,
    replacement: `        if (primaryState.card_variant !== 'B' && primaryState.show_badge === true) {
          const input1 = document.getElementById('input-custom-label-1');
          const input2 = document.getElementById('input-custom-label-2');
          const wrapper2 = document.getElementById('wrapper-custom-label-2');
          const isLabel2Visible = wrapper2 ? !wrapper2.classList.contains('hidden') : false;

          const l1 = (input1?.value || primaryState.custom_labels?.[0] || '').trim();
          const l2 = (isLabel2Visible && input2 ? input2.value : (isLabel2Visible ? (primaryState.custom_labels?.[1] || '') : '')).trim();

          if (!l1) {
            addS1Error('Label 1 wajib diisi jika Tambahkan Label Khusus diaktifkan.', input1);
          }

          if (l1 && l2 && l1.toLowerCase() === l2.toLowerCase()) {
            addS1Error('Label tidak boleh sama.', input2);
          }
        }

        // Validasi Atribut & Keterangan Spesifikasi Tambahan di Step 1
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
        }`
  },
  {
    name: 'pfTargetK - Remove SKU input listener in bindStep2InteractiveEvents',
    target: `      const inpSku = document.getElementById('input-prod-sku');
      if (inpSku) {
        inpSku.oninput = (e) => {
          primaryState.sku = e.target.value.trim();
          updateProductCardLivePreview();
        };
      }`,
    replacement: `      // SKU Induk dikelola di Step 1 Lainnya`
  },
  {
    name: 'pfTargetK2 - Remove bindCustomSpecsEvents from bindStep2InteractiveEvents',
    target: `      // Init Affiliate Listeners
      initAffiliateGlobalListeners();

      bindCustomSpecsEvents();

      bindSizeGuideEvents();`,
    replacement: `      // Init Affiliate Listeners
      initAffiliateGlobalListeners();

      // bindCustomSpecsEvents dikelola di Step 1 Lainnya

      bindSizeGuideEvents();`
  },
  {
    name: 'pfTargetL - In bindFormEvents, bind bindCustomSpecsEvents and input-prod-sku',
    target: `    const btnStep1Next = document.getElementById('btn-step-1-next');
    if (btnStep1Next) {
      btnStep1Next.addEventListener('click', () => goToStep(2));
    }`,
    replacement: `    const btnStep1Next = document.getElementById('btn-step-1-next');
    if (btnStep1Next) {
      btnStep1Next.addEventListener('click', () => goToStep(2));
    }

    // Step 1 Lainnya: Bind Atribut & Spesifikasi Tambahan dan SKU
    bindCustomSpecsEvents();
    const s1SkuInp = document.getElementById('input-prod-sku');
    if (s1SkuInp) {
      s1SkuInp.addEventListener('input', (e) => {
        primaryState.sku = e.target.value.trim();
        if (typeof saveDraftToStorage === 'function') saveDraftToStorage();
      });
    }`
  }
];

applyPatchToFile('js/db.js', dbPatches);
applyPatchToFile('js/product-form.js', pfPatches);

console.log('All patches applied successfully!');
