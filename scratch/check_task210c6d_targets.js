const fs = require('fs');

const content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

function checkTarget(name, target) {
  const normTarget = target.replace(/\r?\n/g, eol);
  const idx = content.indexOf(normTarget);
  if (idx === -1) {
    console.error(`[FAIL] Target not found: ${name}`);
    return false;
  }
  const secondIdx = content.indexOf(normTarget, idx + normTarget.length);
  if (secondIdx !== -1) {
    console.error(`[FAIL] Target not unique: ${name}`);
    return false;
  }
  console.log(`[PASS] Target unique: ${name}`);
  return true;
}

// 1. loadProductForEdit custom_labels
checkTarget('1. loadProductForEdit custom_labels',
`      has_custom_labels: prod.has_custom_labels !== undefined ? Boolean(prod.has_custom_labels) : (Array.isArray(prod.custom_labels) && prod.custom_labels.length > 0),
      custom_labels: prod.card_variant === 'B' ? [] : (Array.isArray(prod.custom_labels) ? [...prod.custom_labels].filter(Boolean) : (typeof prod.custom_labels === 'string' && prod.custom_labels.trim() ? prod.custom_labels.split(',').map(s => s.trim()).filter(Boolean) : [])),
      custom_specs:`
);

// 2. Card 2 Step 1 HTML start
checkTarget('2. Card 2 Step 1 HTML start',
`              <!-- CARD 2: INFORMASI KARTU PRODUK -->
              <div id="card-step1-card-info" class="bg-white rounded-lg border-0 shadow-none p-3.5 sm:p-6 space-y-5 sm:space-y-6 step1-section-card w-full \${(!primaryState.product_type || (primaryState.is_active && !primaryState.card_variant)) ? 'hidden' : 'block'}">
                <!-- Header Card 2 -->
                <div class="flex items-center justify-between pb-1">
                  <h2 class="text-base sm:text-lg font-bold" style="color: var(--color-primary) !important;">Informasi Kartu Produk</h2>
                </div>

                <!-- Input 1 di Card 2: Tambahkan Label Khusus -->
                <div id="section-step1-input6-labels" class="space-y-4">
                  <div class="pb-2 border-b border-slate-100 flex items-center justify-between gap-3">
                        <div>
                          <label class="block text-xs font-bold text-slate-800">
                            Tambahkan Label Khusus
                          </label>
                          <p class="text-xs text-slate-500 mt-0.5">Label promosi khusus di kartu etalase (misal: Free Ongkir, Best Seller, Siap 1 Jam).</p>
                          <p id="label-custom-disabled-notice" class="\${primaryState.card_variant === 'B' ? 'block' : 'hidden'} text-xs font-semibold text-amber-600 mt-1">Jenis Kartu Produk tidak mendukung Label Khusus</p>
                        </div>
                        <!-- TOGGLE SWITCH ON/OFF -->
                        <label class="relative inline-flex items-center select-none shrink-0 \${primaryState.card_variant === 'B' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}">
                          <input type="checkbox" id="toggle-enable-custom-labels" class="sr-only peer" \${(primaryState.card_variant !== 'B' && primaryState.show_badge !== false && (primaryState.has_custom_labels !== false)) ? 'checked' : ''} \${primaryState.card_variant === 'B' ? 'disabled' : ''}>
                          <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]"></div>
                        </label>
                      </div>`
);

// 2b. Close #label-custom-controls
checkTarget('2b. Close label-custom-controls',
`                        <!-- Indikator Info Kapasitas Baris Label Pintar -->
                        <div id="custom-labels-capacity-info" class="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 pt-1">
                          \${getCustomLabelsCapacityMessage(primaryState.name, primaryState.custom_labels)}
                        </div>
                      </div>
                    </div>

                    <!-- Input 7: Pengaturan Label Footer (Khusus Model C) -->`
);

// 3. Card 2 Step 1 HTML end
checkTarget('3. Card 2 Step 1 HTML end',
`                <!-- Teks Informasi Kecil di Card 2 -->
                <p class="text-xs text-slate-500 pt-3 border-t border-slate-100 leading-relaxed">
                  Buka Tab Desain Kartu pada Preview Kartu Produk, Untuk Mengubah Gaya/Desain Kartu Produk.
                </p>
              </div>

              <!-- TOMBOL AKSI BAWAH STEP 1 -->`
);

// 4. syncCustomLabelsUIForVariant
checkTarget('4. syncCustomLabelsUIForVariant',
`    // SINKRONISASI TAMPILAN LABEL KHUSUS BERDASARKAN VARIAN KARTU (MODEL 2 = OFF & READONLY/DISABLED)
    function syncCustomLabelsUIForVariant(variantCode) {
      const v = variantCode || primaryState.card_variant || 'A';
      const toggle = document.getElementById('toggle-enable-custom-labels');
      const toggleWrapper = toggle?.closest('label');
      const notice = document.getElementById('label-custom-disabled-notice');
      const container = document.getElementById('container-custom-labels-inputs');
      const badgeContainerDesk = document.getElementById('cfg-badge-container-desk');
      const badgeContainerMob = document.getElementById('cfg-badge-container-mob');

      if (v === 'B') {
        primaryState.show_badge = false;
        primaryState.custom_labels = [];
        if (toggle) {
          toggle.checked = false;
          toggle.disabled = true;
        }
        if (toggleWrapper) {
          toggleWrapper.classList.add('opacity-50', 'cursor-not-allowed');
          toggleWrapper.classList.remove('cursor-pointer');
        }
        if (notice) {
          notice.textContent = 'Jenis Kartu Produk tidak mendukung Label Khusus';
          notice.classList.remove('hidden');
          notice.classList.add('block');
        }
        if (container) {
          container.classList.add('hidden');
        }
        const inp1 = document.getElementById('input-custom-label-1');
        const inp2 = document.getElementById('input-custom-label-2');
        if (inp1) inp1.value = '';
        if (inp2) inp2.value = '';
        if (badgeContainerDesk) badgeContainerDesk.classList.add('hidden');
        if (badgeContainerMob) badgeContainerMob.classList.add('hidden');
      } else {
        primaryState.show_badge = true;
        if (toggle) {
          toggle.disabled = false;
          toggle.checked = true;
        }
        if (toggleWrapper) {
          toggleWrapper.classList.remove('opacity-50', 'cursor-not-allowed');
          toggleWrapper.classList.add('cursor-pointer');
        }
        if (notice) {
          notice.classList.add('hidden');
          notice.classList.remove('block');
        }
        if (container) {
          container.classList.remove('hidden');
        }
        if (badgeContainerDesk) badgeContainerDesk.classList.remove('hidden');
        if (badgeContainerMob) badgeContainerMob.classList.remove('hidden');
      }
    }`
);

// 5. updateStep1SequentialGatingDOM
checkTarget('5. updateStep1SequentialGatingDOM',
`      // Otomasi Nilai Label OFF & Nonaktif Khusus Model 2 (Kartu Minimalis)
      syncCustomLabelsUIForVariant(primaryState.card_variant);

      updateProductCardLivePreview();
    }`
);

// 6. updateProductCardLivePreview custom_labels
checkTarget('6. updateProductCardLivePreview custom_labels',
`    if (rawCustomLabels.length === 0 && Array.isArray(primaryState.custom_labels) && primaryState.custom_labels.length > 0) {
      rawCustomLabels = primaryState.custom_labels.filter(Boolean);
    }
    primaryState.custom_labels = rawCustomLabels.slice(0, 2);`
);

// 7. syncStateFromDOM custom_labels
checkTarget('7. syncStateFromDOM custom_labels',
`    // Custom Labels
    if (primaryState.card_variant === 'B') {
      primaryState.show_badge = false;
      primaryState.has_custom_labels = false;
      primaryState.custom_labels = [];
    } else {`
);
