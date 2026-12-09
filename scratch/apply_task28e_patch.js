const fs = require('fs');

let raw = fs.readFileSync('js/product-form.js', 'utf8');
const isCrlf = raw.includes('\r\n');
let content = raw.replace(/\r\n/g, '\n');

function applyPatch(target, replacement, label) {
  const normTarget = target.replace(/\r\n/g, '\n');
  const normReplace = replacement.replace(/\r\n/g, '\n');
  if (!content.includes(normTarget)) {
    console.error(`Error: ${label} not found!`);
    process.exit(1);
  }
  content = content.replace(normTarget, normReplace);
  console.log(`Success: ${label}`);
}

// 1. Definition of resetTestModeToPreview, handleFormProductDataChange, handleFormProductDataClick
const target1 = `  function hidePreviewTestModeAlert() {
    const roots = [
      document.getElementById('preview-scoped-modal-root'),
      document.getElementById('preview-scoped-modal-root-mob')
    ].filter(Boolean);

    roots.forEach(root => {
      root.classList.add('hidden');
      root.innerHTML = '';
      if (root.id === 'preview-scoped-modal-root') {
        root.className = 'absolute inset-0 z-50 hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs';
      } else {
        root.className = 'absolute inset-0 z-[100] hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs';
      }
    });

    ['preview-test-mode-alert', 'preview-test-mode-alert-mob'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }`;

const replace1 = `  function hidePreviewTestModeAlert() {
    const roots = [
      document.getElementById('preview-scoped-modal-root'),
      document.getElementById('preview-scoped-modal-root-mob')
    ].filter(Boolean);

    roots.forEach(root => {
      root.classList.add('hidden');
      root.innerHTML = '';
      if (root.id === 'preview-scoped-modal-root') {
        root.className = 'absolute inset-0 z-50 hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs';
      } else {
        root.className = 'absolute inset-0 z-[100] hidden flex items-center justify-center p-2 bg-slate-900/50 backdrop-blur-xs';
      }
    });

    ['preview-test-mode-alert', 'preview-test-mode-alert-mob'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  function resetTestModeToPreview() {
    if (previewTestState.sidebarTab !== 'test' && !isPreviewTestMode) {
      return;
    }
    if (typeof hidePreviewTestModeAlert === 'function') {
      hidePreviewTestModeAlert();
    }
    previewTestState.sidebarTab = 'preview';
    isPreviewTestMode = false;
    previewTestState.isDrawerOpen = false;
    updatePreviewSidebarHeader();
    updateProductCardLivePreview();
  }

  function handleFormProductDataChange(e) {
    if (previewTestState.sidebarTab !== 'test' && !isPreviewTestMode) {
      return;
    }
    const target = e.target;
    if (!target || !target.closest) return;

    // Abaikan jika interaksi berasal dari dalam preview (desktop/mobile preview/modal)
    if (target.closest('#desktop-preview-sidebar') ||
        target.closest('#mobile-preview-sheet') ||
        target.closest('#mobile-preview-drawer') ||
        target.closest('#preview-scoped-modal-root') ||
        target.closest('#preview-scoped-modal-root-mob')) {
      return;
    }

    // Abaikan search/filter input internal popover
    if (target.id === 'input-search-step2-cat' ||
        target.id === 'input-search-step2-subcat' ||
        target.id === 'input-step2-cat-new-name' ||
        target.id === 'input-step2-subcat-new-name') {
      return;
    }

    // Periksa apakah target berada di dalam form Step 2 atau Step 1
    if (target.closest('#step-pane-2') || target.closest('#step-pane-1')) {
      resetTestModeToPreview();
    }
  }

  function handleFormProductDataClick(e) {
    if (previewTestState.sidebarTab !== 'test' && !isPreviewTestMode) {
      return;
    }
    const btn = e.target.closest('button, [role="button"], .cat-option-item, .subcat-option-item, .custom-prod-condition-item, .custom-warranty-unit-item, .custom-warranty-type-item, .custom-combo-max-order-item, .btn-opt-combo-max');
    if (!btn) return;

    // Abaikan jika berasal dari dalam preview
    if (btn.closest('#desktop-preview-sidebar') ||
        btn.closest('#mobile-preview-sheet') ||
        btn.closest('#mobile-preview-drawer') ||
        btn.closest('#preview-scoped-modal-root') ||
        btn.closest('#preview-scoped-modal-root-mob')) {
      return;
    }

    // Periksa apakah elemen merupakan kontrol aksi perubahan data
    const isDataBtn = btn.matches(
      '.btn-delete-mat, .btn-delete-fin, .btn-delete-extra, .btn-move-mat, .btn-move-fin, ' +
      '.btn-delete-gallery-img, .btn-move-left-image, .btn-move-right-image, ' +
      '#btn-enable-variants, #btn-disable-variants, #btn-close-var-tier-1, #btn-close-variasi-1, .btn-remove-variation-group, ' +
      '#btn-trigger-variasi-2, #btn-close-variasi-2, #btn-close-var-tier-2, ' +
      '#btn-trigger-variasi-3, #btn-close-variasi-3, #btn-close-var-tier-3, ' +
      '#btn-trigger-variasi-4, #btn-close-variasi-4, #btn-close-var-tier-4, ' +
      '#btn-trigger-extra-service, #btn-trigger-extra-service-normal, .btn-trigger-extra-action, #btn-close-extra-service, ' +
      '#btn-clear-stock-qty, .btn-clear-combo-img, .cat-option-item, .subcat-option-item, ' +
      '.custom-prod-condition-item, .custom-warranty-unit-item, .custom-warranty-type-item, .custom-combo-max-order-item, .btn-opt-combo-max'
    );
    if (isDataBtn) {
      resetTestModeToPreview();
    }
  }`;
applyPatch(target1, replace1, 'resetTestModeToPreview definition');

// 2. bindPreviewModeHeaderButtons
const target2 = `  function bindPreviewModeHeaderButtons() {
    ['btn-preview-mode-passive', 'btn-preview-mode-passive-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          hidePreviewTestModeAlert();
          previewTestState.sidebarTab = 'preview';
          isPreviewTestMode = false;
          previewTestState.isDrawerOpen = false;
          updatePreviewSidebarHeader();
          updateProductCardLivePreview();
        };
      }
    });

    ['btn-preview-mode-test', 'btn-preview-mode-test-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          const check = canActivateTestMode();
          if (!check.allowed) {
            showPreviewTestModeAlert(check);
            return;
          }
          hidePreviewTestModeAlert();
          previewTestState.sidebarTab = 'test';
          isPreviewTestMode = true;
          updatePreviewSidebarHeader();
          updateProductCardLivePreview();
        };
      }
    });
  }`;

const replace2 = `  function bindPreviewModeHeaderButtons() {
    ['btn-preview-mode-passive', 'btn-preview-mode-passive-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          resetTestModeToPreview();
        };
      }
    });

    ['btn-preview-mode-test', 'btn-preview-mode-test-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          const check = canActivateTestMode();
          if (!check.allowed) {
            showPreviewTestModeAlert(check);
            return;
          }
          hidePreviewTestModeAlert();
          previewTestState.sidebarTab = 'test';
          isPreviewTestMode = true;
          updatePreviewSidebarHeader();
          updateProductCardLivePreview();
        };
      }
    });
  }`;
applyPatch(target2, replace2, 'bindPreviewModeHeaderButtons');

// 3. bindEvents
const target3 = `    // Dual Header Buttons: [Preview] vs [Uji Coba]
    ['btn-preview-mode-passive', 'btn-preview-mode-passive-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          if (typeof hidePreviewTestModeAlert === 'function') {
            hidePreviewTestModeAlert();
          }
          previewTestState.sidebarTab = 'preview';
          isPreviewTestMode = false;
          previewTestState.isDrawerOpen = false;
          syncPreviewModeHeaderButtons();
          updateProductCardLivePreview();
        };
      }
    });

    ['btn-preview-mode-test', 'btn-preview-mode-test-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          const check = canActivateTestMode();
          if (!check.allowed) {
            showPreviewTestModeAlert(check);
            return;
          }
          hidePreviewTestModeAlert();
          previewTestState.sidebarTab = 'test';
          syncPreviewModeHeaderButtons();
          updateProductCardLivePreview();
        };
      }
    });`;

const replace3 = `    // Dual Header Buttons: [Preview] vs [Uji Coba]
    ['btn-preview-mode-passive', 'btn-preview-mode-passive-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          resetTestModeToPreview();
        };
      }
    });

    ['btn-preview-mode-test', 'btn-preview-mode-test-mob'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          const check = canActivateTestMode();
          if (!check.allowed) {
            showPreviewTestModeAlert(check);
            return;
          }
          hidePreviewTestModeAlert();
          previewTestState.sidebarTab = 'test';
          isPreviewTestMode = true;
          syncPreviewModeHeaderButtons();
          updateProductCardLivePreview();
        };
      }
    });

    if (!window._productDataChangeAutoResetBound) {
      window._productDataChangeAutoResetBound = true;
      document.addEventListener('input', handleFormProductDataChange, true);
      document.addEventListener('change', handleFormProductDataChange, true);
      document.addEventListener('click', handleFormProductDataClick, true);
    }`;
applyPatch(target3, replace3, 'bindEvents listeners');

// 4. selectCategory
const target4 = `    function selectCategory(catId) {
      const prevId = primaryState.category_id;`;
const replace4 = `    function selectCategory(catId) {
      if (typeof resetTestModeToPreview === 'function') resetTestModeToPreview();
      const prevId = primaryState.category_id;`;
applyPatch(target4, replace4, 'selectCategory');

// 5. subcat click
const target5 = `          const subId = opt.getAttribute('data-id');
          primaryState.sub_category_id = subId;`;
const replace5 = `          const subId = opt.getAttribute('data-id');
          if (typeof resetTestModeToPreview === 'function') resetTestModeToPreview();
          primaryState.sub_category_id = subId;`;
applyPatch(target5, replace5, 'subcat click');

// 6. closeAndShiftVariationTier
const target6 = `    closeAndShiftVariationTier = function (closedTierIndex) {
      // 1. Panggil syncStateFromDOM() terlebih dahulu agar seluruh ketikan terbaru di DOM tersimpan ke state`;
const replace6 = `    closeAndShiftVariationTier = function (closedTierIndex) {
      if (typeof resetTestModeToPreview === 'function') resetTestModeToPreview();
      // 1. Panggil syncStateFromDOM() terlebih dahulu agar seluruh ketikan terbaru di DOM tersimpan ke state`;
applyPatch(target6, replace6, 'closeAndShiftVariationTier');

// 7. Exports at end of product-form.js
const target7 = `    focusAndHighlightValidationTarget,
    canActivateTestMode,
    showPreviewTestModeAlert,
    hidePreviewTestModeAlert
  };
})();

window.ProductForm = ProductForm;`;

const replace7 = `    focusAndHighlightValidationTarget,
    canActivateTestMode,
    showPreviewTestModeAlert,
    hidePreviewTestModeAlert,
    resetTestModeToPreview,
    deactivatePreviewTestMode: resetTestModeToPreview,
    getIsPreviewTestMode: () => isPreviewTestMode
  };
})();

window.ProductForm = ProductForm;
window.resetTestModeToPreview = ProductForm.resetTestModeToPreview;
window.deactivatePreviewTestMode = ProductForm.deactivatePreviewTestMode;`;
applyPatch(target7, replace7, 'exports');

// Restore original line ending style
if (isCrlf) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync('js/product-form.js', content, 'utf8');
console.log('ALL PATCHES APPLIED TO js/product-form.js SUCCESSFULLY!');
