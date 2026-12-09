const fs = require('fs');

const pfPath = 'js/product-form.js';
let pf = fs.readFileSync(pfPath, 'utf8');

// 1. Perbaikan Layout Label Khusus:
// Hilangkan garis horizontal di bawah keterangan Label Khusus (border-b border-slate-100 dan pb-2)
// dan perbarui teks keterangan persis sesuai permintaan
const targetLabelControls = `<div class="pb-2 border-b border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <label class="block text-xs font-bold text-slate-800">
                          Tambahkan Label Khusus
                        </label>
                        <p class="text-xs text-slate-500 mt-0.5">Label promosi khusus di kartu etalase (misal: Free Ongkir, Best Seller, Siap 1 Jam).</p>
                      </div>`;

const replacementLabelControls = `<div class="flex items-center justify-between gap-3">
                      <div>
                        <label class="block text-xs font-bold text-slate-800">
                          Tambahkan Label Khusus
                        </label>
                        <p class="text-xs text-slate-500 mt-0.5">Label Khusus untuk menampilkan informasi khusus pada kartu etalase (misal: Free Ongkir, Best Seller, Siap 1 Jam).</p>
                      </div>`;

if (!pf.includes(targetLabelControls)) {
  console.error('Target label controls not found!');
  process.exit(1);
}
pf = pf.replace(targetLabelControls, replacementLabelControls);
console.log('1. Replaced label controls header and removed divider line.');

// 2. Penyempurnaan focusAndHighlightValidationTarget
const targetFocusFnStart = `  function focusAndHighlightValidationTarget(targetEl) {
    if (!targetEl) return;

    // 1. Resolve element if targetEl is a selector string or element
    let el = typeof targetEl === 'string'
      ? document.querySelector(targetEl)
      : ((targetEl && targetEl.id) ? (document.getElementById(targetEl.id) || targetEl) : targetEl);

    if (!el) return;

    // 2. Check if target is inside Step 1 and we are currently on Step 2
    const isInsideStep1 = Boolean(
      (typeof el.closest === 'function' && el.closest('#step-pane-1')) ||
      el.id === 'input-prod-name' ||
      el.id === 'select-prod-category' ||
      el.id === 'section-step1-basic'
    );
    if (isInsideStep1 && currentStep !== 1) {
      if (typeof goToStep === 'function') goToStep(1);
    }

    // 3. Open any closed accordions, cards, or collapsible sections containing target
    if (typeof cardAccordionState !== 'undefined' && typeof syncCardAccordionDOM === 'function') {
      const accordionBody = (typeof el.closest === 'function') ? el.closest('[id^="accordion-body-"]') : null;
      if (accordionBody && accordionBody.id) {
        const key = accordionBody.id.replace('accordion-body-', '');
        if (cardAccordionState[key] === false) {
          cardAccordionState[key] = true;
          syncCardAccordionDOM();
        }
      }
    }

    // Expand details or hidden parent panels (excluding step panes)
    let parent = el.parentElement;
    while (parent && parent !== document.body) {
      if (parent.tagName === 'DETAILS' && !parent.open) {
        parent.open = true;
      }
      if (parent.classList && parent.classList.contains('hidden') && parent.id && parent.id !== 'step-pane-1' && parent.id !== 'step-pane-2') {
        parent.classList.remove('hidden');
      }
      parent = parent.parentElement;
    }

    // 4. Wait for layout settling using rAF check
    let attempts = 0;
    const maxAttempts = 12;
    function executeScrollAndHighlight() {
      attempts++;
      const activeEl = (el.id ? document.getElementById(el.id) : null) || el;
      if (!activeEl || !activeEl.isConnected) {
        if (attempts < maxAttempts) {
          requestAnimationFrame(executeScrollAndHighlight);
        }
        return;
      }

      const rect = activeEl.getBoundingClientRect();
      if ((rect.height === 0 || activeEl.offsetParent === null) && attempts < maxAttempts) {
        requestAnimationFrame(executeScrollAndHighlight);
        return;
      }

      const vp = document.getElementById('admin-main-viewport');
      if (vp) {
        const vpRect = vp.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();

        // Calculate sticky header/subnav offset
        const subnavEl = document.getElementById('step2-subnav-fixed') || document.getElementById('step2-subnav');
        const subnavHeight = (subnavEl && subnavEl.offsetHeight > 0) ? subnavEl.offsetHeight : (currentStep === 2 ? 44 : 0);

        // Top clearance: sticky subnav height + 20px comfortable reading margin
        const topClearance = subnavHeight + 20;

        // Current scroll position + distance of element top from viewport top - clearance
        const targetScrollTop = vp.scrollTop + (elRect.top - vpRect.top) - topClearance;

        if (typeof vp.scrollTo === 'function') {
          vp.scrollTo({
            top: Math.max(0, targetScrollTop),
            behavior: 'smooth'
          });
        } else {
          vp.scrollTop = Math.max(0, targetScrollTop);
        }
      } else if (typeof activeEl.scrollIntoView === 'function') {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // 5. Highlight target input cleanly
      const highlightBox = (typeof activeEl.closest === 'function')
        ? (activeEl.closest('.variation-option-row, tr, .step2-section-card, .form-group') || activeEl)
        : activeEl;

      if (activeEl.classList) {
        activeEl.classList.add('ring-2', 'ring-amber-400', 'transition-all');
      }
      if (highlightBox && highlightBox !== activeEl && highlightBox.classList) {
        highlightBox.classList.add('ring-2', 'ring-amber-400', 'transition-all');
      }

      setTimeout(() => {
        if (activeEl.classList) activeEl.classList.remove('ring-2', 'ring-amber-400');
        if (highlightBox && highlightBox.classList) highlightBox.classList.remove('ring-2', 'ring-amber-400');
      }, 3000);

      // 6. Focus input without secondary scroll jump
      if (typeof activeEl.focus === 'function' && activeEl.tagName !== 'DIV' && activeEl.tagName !== 'TR' && activeEl.tagName !== 'TABLE') {
        try {
          activeEl.focus({ preventScroll: true });
        } catch (err) { }
      }
    }

    requestAnimationFrame(executeScrollAndHighlight);
  }`;

const replacementFocusFn = `  function focusAndHighlightValidationTarget(targetEl) {
    if (!targetEl) return;

    // 1. Resolve element if targetEl is a selector string or element
    let el = typeof targetEl === 'string'
      ? document.querySelector(targetEl)
      : ((targetEl && targetEl.id) ? (document.getElementById(targetEl.id) || targetEl) : targetEl);

    if (!el) return;

    // 2. Check if target is inside Step 1 and we are currently on Step 2
    const isInsideStep1 = Boolean(
      (typeof el.closest === 'function' && el.closest('#step-pane-1')) ||
      el.id === 'input-prod-name' ||
      el.id === 'select-prod-category' ||
      el.id === 'section-step1-basic' ||
      (el.id && el.id.startsWith('section-step1-')) ||
      (el.id && el.id.startsWith('card-step1-'))
    );
    if (isInsideStep1 && currentStep !== 1) {
      if (typeof goToStep === 'function') goToStep(1);
    }

    const isInsideStep2 = Boolean(
      (typeof el.closest === 'function' && el.closest('#step-pane-2')) ||
      (el.id && el.id.startsWith('card-step2-')) ||
      (el.id && el.id.startsWith('section-step2-'))
    );
    if (isInsideStep2 && currentStep !== 2) {
      if (typeof goToStep === 'function') goToStep(2);
    }

    // Tutup mobile preview sheet / drawer jika sedang terbuka agar tidak menghalangi form
    const mobSheet = document.getElementById('mobile-preview-sheet');
    const isMobileSheetOpen = mobSheet && !mobSheet.classList.contains('translate-y-full');
    if (isMobileSheetOpen) {
      const closeFn = (typeof closeMobilePreview === 'function' ? closeMobilePreview : (typeof ProductForm !== 'undefined' && typeof ProductForm.closeMobilePreview === 'function' ? ProductForm.closeMobilePreview : null));
      if (typeof closeFn === 'function') {
        closeFn();
      }
    }
    if (typeof closeProductSpecDrawer === 'function') {
      try { closeProductSpecDrawer(); } catch (_) { }
    }

    // 3. Buka accordion atau kontainer tertutup jika elemen target berada di dalamnya
    if (typeof cardAccordionState !== 'undefined' && typeof syncCardAccordionDOM === 'function') {
      const accordionBody = (typeof el.closest === 'function') ? el.closest('[id^="accordion-body-"]') : null;
      if (accordionBody && accordionBody.id) {
        const key = accordionBody.id.replace('accordion-body-', '');
        if (cardAccordionState[key] === false) {
          cardAccordionState[key] = true;
          syncCardAccordionDOM();
        }
      }
    }

    // Buka parent panel atau details tertutup (kecuali step-pane)
    let parent = el.parentElement;
    while (parent && parent !== document.body) {
      if (parent.tagName === 'DETAILS' && !parent.open) {
        parent.open = true;
      }
      if (parent.classList && parent.classList.contains('hidden') && parent.id !== 'step-pane-1' && parent.id !== 'step-pane-2') {
        parent.classList.remove('hidden');
      }
      parent = parent.parentElement;
    }

    // 4. Tunggu layout stabil sebelum melakukan smooth scroll dan highlight
    let attempts = 0;
    const maxAttempts = 12;
    function executeScrollAndHighlight() {
      attempts++;
      const activeEl = (el.id ? document.getElementById(el.id) : null) || el;
      if (!activeEl || !activeEl.isConnected) {
        if (attempts < maxAttempts) {
          requestAnimationFrame(executeScrollAndHighlight);
        }
        return;
      }

      const rect = activeEl.getBoundingClientRect();
      if ((rect.height === 0 || activeEl.offsetParent === null) && attempts < maxAttempts) {
        requestAnimationFrame(executeScrollAndHighlight);
        return;
      }

      const vp = document.getElementById('admin-main-viewport');
      if (vp) {
        const vpRect = vp.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();

        // Hitung offset sticky header/subnav
        const subnavEl = document.getElementById('step2-subnav-fixed') || document.getElementById('step2-subnav');
        const subnavHeight = (subnavEl && subnavEl.offsetHeight > 0 && currentStep === 2) ? subnavEl.offsetHeight : 0;

        // Top clearance: sticky subnav height + 20px reading margin
        const topClearance = subnavHeight + 20;

        // Posisi scroll target
        const targetScrollTop = vp.scrollTop + (elRect.top - vpRect.top) - topClearance;

        if (typeof vp.scrollTo === 'function') {
          vp.scrollTo({
            top: Math.max(0, targetScrollTop),
            behavior: 'smooth'
          });
        } else {
          vp.scrollTop = Math.max(0, targetScrollTop);
        }
      } else if (typeof activeEl.scrollIntoView === 'function') {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // 5. Berikan highlight ring amber selama 3 detik
      const highlightBox = (typeof activeEl.closest === 'function')
        ? (activeEl.closest('.variation-option-row, tr, .step2-section-card, .form-group') || activeEl)
        : activeEl;

      if (activeEl.classList) {
        activeEl.classList.add('ring-2', 'ring-amber-400', 'transition-all');
        if (activeEl.tagName === 'DIV' && !activeEl.className.includes('rounded')) {
          activeEl.classList.add('rounded-lg');
          activeEl.dataset.tempRounded = 'true';
        }
      }
      if (highlightBox && highlightBox !== activeEl && highlightBox.classList) {
        highlightBox.classList.add('ring-2', 'ring-amber-400', 'transition-all');
      }

      // Khusus seksi foto produk, tambahkan highlight juga pada kontainer galeri foto
      const photoGrid = (activeEl.id === 'section-step1-input4-photo') ? activeEl.querySelector('#gallery-slots-container') : null;
      if (photoGrid && photoGrid.classList) {
        photoGrid.classList.add('ring-2', 'ring-amber-400', 'transition-all', 'rounded-lg');
      }

      setTimeout(() => {
        if (activeEl.classList) {
          activeEl.classList.remove('ring-2', 'ring-amber-400');
          if (activeEl.dataset.tempRounded) {
            activeEl.classList.remove('rounded-lg');
            delete activeEl.dataset.tempRounded;
          }
        }
        if (highlightBox && highlightBox !== activeEl && highlightBox.classList) {
          highlightBox.classList.remove('ring-2', 'ring-amber-400');
        }
        if (photoGrid && photoGrid.classList) {
          photoGrid.classList.remove('ring-2', 'ring-amber-400', 'rounded-lg');
        }
      }, 3000);

      // 6. Arahkan fokus ke input terkait apabila elemen mendukung fokus
      const focusCandidate = (typeof activeEl.focus === 'function' && activeEl.tagName !== 'DIV' && activeEl.tagName !== 'TR' && activeEl.tagName !== 'TABLE')
        ? activeEl
        : (typeof activeEl.querySelector === 'function' ? activeEl.querySelector('input:not([type="hidden"]), select, textarea, button') : null);

      if (focusCandidate && typeof focusCandidate.focus === 'function') {
        try {
          focusCandidate.focus({ preventScroll: true });
        } catch (err) { }
      }
    }

    if (isMobileSheetOpen) {
      setTimeout(executeScrollAndHighlight, 320);
    } else {
      requestAnimationFrame(executeScrollAndHighlight);
    }
  }`;

if (!pf.includes(targetFocusFnStart)) {
  console.error('Target focus function not found!');
  process.exit(1);
}
pf = pf.replace(targetFocusFnStart, replacementFocusFn);
console.log('2. Updated focusAndHighlightValidationTarget function.');

// 3. Penyempurnaan Validasi Step 1 dan Auto-Scroll di goToStep
const targetGoToStepValidation = `      // Validasi Step 1 jika ingin maju dari Step 1 ke Step 2
      if (currentStep === 1) {
        const s1Errors = [];
        let firstInvalidEl = null;

        function addS1Error(msg, el) {
          s1Errors.push(msg);
          if (!firstInvalidEl && el) firstInvalidEl = el;
        }

        if (!primaryState.product_type || (primaryState.product_type !== 'physical' && primaryState.product_type !== 'non_physical')) {
          addS1Error('Pilih Jenis Produk / Layanan terlebih dahulu (Fisik atau Non Fisik).', document.getElementById('section-step1-input1-type') || document.getElementById('product-type-selector-group'));
        }
        if (primaryState.is_active && !primaryState.card_variant) {
          addS1Error('Pilih Jenis Model Kartu Produk terlebih dahulu.', document.getElementById('section-step1-input3-cardmodel') || document.querySelector('input[name="card_variant_radio"]')?.closest('label'));
        }
        if (primaryState.is_active && (!primaryState.images || primaryState.images.length === 0) && !primaryState.image_url) {
          addS1Error('Foto produk wajib diunggah minimal 1 foto sebagai cover.', document.getElementById('section-step1-input4-photo') || document.getElementById('btn-slot-add-photo') || document.getElementById('input-prod-image'));
        }
        if (!primaryState.name || primaryState.name.trim().length < 5) {
          addS1Error('Nama Produk wajib diisi minimal 5 karakter.', document.getElementById('input-prod-name'));
          const s1NameInput = document.getElementById('input-prod-name');
          const s1MinLenErr = document.getElementById('name-min-length-error');
          if (s1MinLenErr) s1MinLenErr.classList.remove('hidden');
          if (s1NameInput) {
            s1NameInput.classList.add('border-red-500', 'focus:border-red-500', 'focus:ring-red-100');
          }
        }
        if (primaryState.card_variant !== 'B' && primaryState.show_badge === true) {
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

        if (s1Errors.length > 0) {
          showWizardErrorBanner(s1Errors);
          if (firstInvalidEl) {
            firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (typeof firstInvalidEl.focus === 'function' && firstInvalidEl.tagName !== 'DIV') {
              firstInvalidEl.focus();
            }
          }
          return;
        }
      }`;

const replacementGoToStepValidation = `      // Validasi Step 1 jika ingin maju dari Step 1 ke Step 2 (Task 2.10C-6F-1)
      if (currentStep === 1) {
        const s1Errors = [];
        const invalidEntries = [];

        function addS1Error(msg, el) {
          s1Errors.push(msg);
          if (el) invalidEntries.push({ msg, el });
        }

        // 1. Jenis Produk (Fisik atau Non Fisik)
        if (!primaryState.product_type || (primaryState.product_type !== 'physical' && primaryState.product_type !== 'non_physical')) {
          const elProdType = document.getElementById('product-type-selector-group') || document.getElementById('section-step1-input1-type');
          addS1Error('Pilih Jenis Produk / Layanan terlebih dahulu (Fisik atau Non Fisik).', elProdType);
        }

        // 2. Model Kartu Produk (Hanya jika Etalase ON)
        if (primaryState.is_active && !primaryState.card_variant) {
          const elCardModel = document.getElementById('card-model-selector-group') || document.getElementById('section-step1-input3-cardmodel');
          addS1Error('Pilih Jenis Model Kartu Produk terlebih dahulu.', elCardModel);
        }

        // 3. Foto Produk (Minimal 1 Foto sebagai cover jika Etalase ON)
        if (primaryState.is_active && (!primaryState.images || primaryState.images.length === 0) && !primaryState.image_url) {
          const elPhoto = document.getElementById('section-step1-input4-photo') || document.getElementById('btn-slot-add-photo') || document.getElementById('gallery-slots-container');
          addS1Error('Foto produk wajib diunggah minimal 1 foto sebagai cover.', elPhoto);
        }

        // 4. Nama Produk (Minimal 5 karakter, berlaku baik Etalase ON maupun OFF)
        if (!primaryState.name || primaryState.name.trim().length < 5) {
          const s1NameInput = document.getElementById('input-prod-name');
          const s1MinLenErr = document.getElementById('name-min-length-error');
          if (s1MinLenErr) s1MinLenErr.classList.remove('hidden');
          if (s1NameInput) {
            s1NameInput.classList.add('border-red-500', 'focus:border-red-500', 'focus:ring-red-100');
          }
          addS1Error('Nama Produk wajib diisi minimal 5 karakter.', s1NameInput);
        }

        // 5. Label Khusus (Hanya jika Etalase ON, Model bukan B, dan toggle Tambahkan Label Khusus aktif)
        if (primaryState.is_active && primaryState.card_variant !== 'B' && primaryState.show_badge === true) {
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

        if (s1Errors.length > 0) {
          showWizardErrorBanner(s1Errors);

          // Urutkan elemen invalid berdasarkan urutan posisi DOM dari atas ke bawah
          invalidEntries.sort((a, b) => {
            if (!a.el || !b.el) return 0;
            if (a.el === b.el) return 0;
            const pos = a.el.compareDocumentPosition(b.el);
            if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
            if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
            return 0;
          });

          const firstInvalidEl = invalidEntries[0]?.el;
          if (firstInvalidEl) {
            focusAndHighlightValidationTarget(firstInvalidEl);
          }
          return;
        }
      }`;

if (!pf.includes(targetGoToStepValidation)) {
  console.error('Target goToStep validation block not found!');
  process.exit(1);
}
pf = pf.replace(targetGoToStepValidation, replacementGoToStepValidation);
console.log('3. Updated goToStep validation and auto-scroll logic.');

fs.writeFileSync(pfPath, pf, 'utf8');
console.log('SUCCESS: All patches applied cleanly to js/product-form.js.');
