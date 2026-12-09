const fs = require('fs');

const original = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = original.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';
let content = original.replace(/\r\n/g, '\n');

console.log('Original length:', original.length);

function doReplace(name, target, replacement) {
  const normTarget = target.replace(/\r\n/g, '\n');
  const normReplacement = replacement.replace(/\r\n/g, '\n');
  
  const occurrences = content.split(normTarget).length - 1;
  if (occurrences !== 1) {
    console.error(`ERROR in ${name}: expected 1 occurrence, found ${occurrences}`);
    process.exit(1);
  }
  content = content.replace(normTarget, normReplacement);
  console.log(`[OK] Replaced: ${name}`);
}

// 1. Forward declaration (only if not already added)
if (!content.includes('let navigateToVariantTableDirectly = null;')) {
  doReplace(
    '1. Forward declaration navigateToVariantTableDirectly',
    '  let syncShippingVariantDimensionsVisibility = null;',
    '  let syncShippingVariantDimensionsVisibility = null;\n  let navigateToVariantTableDirectly = null;'
  );
} else {
  console.log('[SKIP] Forward declaration already present');
}

// 2. COD markup in renderStep2Content
const codTarget = `                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="text-xs font-bold text-slate-800">Sistem COD (Bayar di Tempat)</span>
                      <div class="group relative cursor-pointer inline-flex items-center text-slate-400 hover:text-slate-600 btn-help-popover shrink-0" tabindex="0">
                        <i class="bi bi-question-circle text-xs"></i>
                        <div class="admin-help-tooltip hidden group-hover:block group-focus:block absolute left-5 top-0 z-50 w-64 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl pointer-events-none leading-relaxed">
                          Izinkan pembeli membayar pesanan secara tunai saat barang diterima, baik melalui kurir antar toko maupun ekspedisi rekanan.
                        </div>
                      </div>
                    </div>`;

const codReplacement = `                    <span class="text-xs font-bold text-slate-800 leading-normal">Sistem COD (Bayar di Tempat)</span>
                    <div class="group relative cursor-pointer inline-flex items-center text-slate-400 hover:text-slate-600 btn-help-popover shrink-0 ml-0.5" tabindex="0">
                      <i class="bi bi-question-circle text-xs"></i>
                      <div class="admin-help-tooltip hidden group-hover:block group-focus:block absolute left-5 top-0 z-50 w-64 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl pointer-events-none leading-relaxed">
                        Izinkan pembeli membayar pesanan secara tunai saat barang diterima, baik melalui kurir antar toko maupun ekspedisi rekanan.
                      </div>
                    </div>`;

doReplace('2. COD markup without intermediate 44px div', codTarget, codReplacement);

// 3. autoScrollVariationTableToRight isProgrammaticTabScroll guard
const scrollGuardTarget = `          if (vp && vpScrollTop !== null && vp.scrollTop !== vpScrollTop) {
            vp.scrollTop = vpScrollTop;
          }`;

const scrollGuardReplacement = `          if (!isProgrammaticTabScroll && vp && vpScrollTop !== null && vp.scrollTop !== vpScrollTop) {
            vp.scrollTop = vpScrollTop;
          }`;

doReplace('3. autoScrollVariationTableToRight scroll guard', scrollGuardTarget, scrollGuardReplacement);

// 4. setVariantDimensionsState & navigateToVariantTableDirectly
const setVarTarget = `      setVariantDimensionsState = function (enabled, triggeredByUser = false) {
        const isTransitionOffToOn = (!primaryState.has_variant_dimensions && !primaryState.shipping_config?.has_variant_dimensions) && enabled;
        primaryState.has_variant_dimensions = enabled;
        if (!primaryState.shipping_config) primaryState.shipping_config = {};
        primaryState.shipping_config.has_variant_dimensions = enabled;

        // Pending auto-scroll management: pemicu scroll tertunda hanya saat transisi OFF -> ON oleh aksi user
        if (isTransitionOffToOn && triggeredByUser) {
          pendingAutoScrollVariantDimensions = true;
        } else if (!enabled) {
          pendingAutoScrollVariantDimensions = false;
        }

        if (typeof syncShippingVariantDimensionsVisibility === 'function') {
          syncShippingVariantDimensionsVisibility();
        }

        refreshCombinationMatrixTable({ shouldAutoScroll: false });
      };

      triggerPendingVariantDimensionsAutoScroll = function () {`;

const setVarReplacement = `      setVariantDimensionsState = function (enabled, triggeredByUser = false) {
        const isTransitionOffToOn = (!primaryState.has_variant_dimensions && !primaryState.shipping_config?.has_variant_dimensions) && enabled;
        primaryState.has_variant_dimensions = enabled;
        if (!primaryState.shipping_config) primaryState.shipping_config = {};
        primaryState.shipping_config.has_variant_dimensions = enabled;

        // Reset scroll tertunda karena navigasi langsung dijalankan saat user ON
        pendingAutoScrollVariantDimensions = false;

        if (typeof syncShippingVariantDimensionsVisibility === 'function') {
          syncShippingVariantDimensionsVisibility();
        }

        refreshCombinationMatrixTable({ shouldAutoScroll: false });

        if (isTransitionOffToOn && triggeredByUser) {
          if (typeof navigateToVariantTableDirectly === 'function') {
            navigateToVariantTableDirectly();
          }
        }
      };

      navigateToVariantTableDirectly = function () {
        const matrixSection = document.getElementById('combination-matrix-section');
        const vp = document.getElementById('admin-main-viewport');
        if (!matrixSection || !vp) return;

        isProgrammaticTabScroll = true;
        currentStep2ActiveCardId = 'card-step2-sales';
        if (typeof setActiveStep2NavTab === 'function') {
          setActiveStep2NavTab('card-step2-sales', true);
        }

        const subnav = document.getElementById('step2-subnav');
        const subnavHeight = subnav ? subnav.offsetHeight : 54;
        const matrixRect = matrixSection.getBoundingClientRect();
        const vpRect = vp.getBoundingClientRect();
        const targetScroll = vp.scrollTop + (matrixRect.top - vpRect.top) - (subnavHeight - 12);

        if (typeof vp.scrollTo === 'function') {
          vp.scrollTo({
            top: Math.max(0, targetScroll),
            behavior: 'smooth'
          });
        } else {
          vp.scrollTop = Math.max(0, targetScroll);
        }

        setTimeout(() => {
          if (typeof autoScrollVariationTableToRight === 'function') {
            autoScrollVariationTableToRight();
          }
        }, 250);

        setTimeout(() => {
          isProgrammaticTabScroll = false;
        }, 800);
      };

      triggerPendingVariantDimensionsAutoScroll = function () {`;

doReplace('4. setVariantDimensionsState and navigateToVariantTableDirectly', setVarTarget, setVarReplacement);

// 5. Expose navigateToVariantTableDirectly on ProductForm and window
const exportTarget = `    autoScrollVariationTableToRight: () => { if (typeof autoScrollVariationTableToRight === 'function') autoScrollVariationTableToRight(); },
    setVariantDimensionsState: (enabled, user) => { if (typeof setVariantDimensionsState === 'function') setVariantDimensionsState(enabled, user); },
    refreshCombinationMatrixTable: (opts) => { if (typeof rebuildCombinationMatrix === 'function') rebuildCombinationMatrix(opts); }
  };
})();

window.ProductForm = ProductForm;`;

const exportReplacement = `    autoScrollVariationTableToRight: () => { if (typeof autoScrollVariationTableToRight === 'function') autoScrollVariationTableToRight(); },
    setVariantDimensionsState: (enabled, user) => { if (typeof setVariantDimensionsState === 'function') setVariantDimensionsState(enabled, user); },
    navigateToVariantTableDirectly: () => { if (typeof navigateToVariantTableDirectly === 'function') navigateToVariantTableDirectly(); },
    refreshCombinationMatrixTable: (opts) => { if (typeof rebuildCombinationMatrix === 'function') rebuildCombinationMatrix(opts); }
  };
})();

window.ProductForm = ProductForm;
window.navigateToVariantTableDirectly = ProductForm.navigateToVariantTableDirectly;`;

doReplace('5. Expose navigateToVariantTableDirectly on ProductForm and window', exportTarget, exportReplacement);

const finalContent = isCRLF ? content.replace(/\n/g, '\r\n') : content;
fs.writeFileSync('js/product-form.js', finalContent, 'utf8');
console.log('Successfully written patched js/product-form.js! New length:', finalContent.length);
