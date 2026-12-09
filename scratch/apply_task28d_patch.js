const fs = require('fs');

const filePath = 'js/product-form.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. New focusAndHighlightValidationTarget
const newFocusFn = `  function focusAndHighlightValidationTarget(targetEl) {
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

// 2. Locate boundaries of focusAndHighlightValidationTarget
const fn1Start = content.indexOf('function focusAndHighlightValidationTarget(targetEl) {');
const fn2Start = content.indexOf('function canActivateTestMode() {');
const fn3Start = content.indexOf('function checkAllVariationsSelected() {');

if (fn1Start === -1 || fn2Start === -1 || fn3Start === -1) {
  console.error('Failed to locate function boundaries:', { fn1Start, fn2Start, fn3Start });
  process.exit(1);
}

// 3. New canActivateTestMode implementation
const newCanActivateFn = `  function canActivateTestMode() {
    if (currentStep === 1) {
      return {
        allowed: false,
        title: 'Mode Uji Coba Belum Tersedia',
        missingItems: ['Beralih ke Step 2 untuk menguji pratinjau Detail Produk.'],
        reason: 'Mode Uji Coba khusus untuk menguji tampilan Detail Produk di Step 2.'
      };
    }

    const missingItems = [];
    const invalidTargets = [];

    // 1. Validasi Nama Produk (Step 1 atau Step 2)
    const prodNameInp = (currentStep === 2)
      ? (document.getElementById('step2-input-name') || document.getElementById('input-prod-name'))
      : document.getElementById('input-prod-name');
    const prodNameVal = (prodNameInp?.value || primaryState.name || '').trim();
    if (!prodNameVal) {
      missingItems.push('Nama Produk');
      if (prodNameInp) invalidTargets.push({ el: prodNameInp, label: 'Nama Produk' });
    }

    // 2. Validasi Kategori (Step 1 atau Step 2)
    const catSelect = document.getElementById('select-prod-category');
    const catTrigger = (currentStep === 2)
      ? (document.getElementById('btn-step2-cat-trigger') || document.getElementById('select-step2-cat') || catSelect)
      : catSelect;
    const catVal = (catSelect?.value || primaryState.category_id || '').trim();
    if (!catVal) {
      missingItems.push('Kategori Produk');
      if (catTrigger) invalidTargets.push({ el: catTrigger, label: 'Kategori Produk' });
    }

    // ==========================================================================
    // KASUS A: PRODUK TANPA VARIASI (has_variants === false)
    // ==========================================================================
    if (!primaryState.has_variants) {
      // A.1. Harga Jual (Minimal 99 untuk Produk Tanpa Variasi)
      const singlePriceInp = document.getElementById('input-single-price');
      const rawSinglePriceStr = (singlePriceInp && singlePriceInp.value.trim() !== '') ? singlePriceInp.value.trim() : (primaryState.price !== undefined && primaryState.price !== null ? String(primaryState.price).trim() : '');
      const priceVal = rawSinglePriceStr !== '' ? parseFloat(rawSinglePriceStr) : NaN;
      if (rawSinglePriceStr === '' || isNaN(priceVal)) {
        missingItems.push('Harga Jual');
        if (singlePriceInp) invalidTargets.push({ el: singlePriceInp, label: 'Harga Jual' });
      } else if (priceVal < 99) {
        missingItems.push('Harga Jual (Minimal Rp99)');
        if (singlePriceInp) invalidTargets.push({ el: singlePriceInp, label: 'Harga Jual (Minimal Rp99)' });
      }

      // A.2. Stok Produk
      const stockInp = document.getElementById('input-stock-qty');
      const rawStock = stockInp ? stockInp.value.trim() : (primaryState.is_unlimited_stock ? 'Unlimited' : (primaryState.stock !== null && primaryState.stock !== undefined ? String(primaryState.stock).trim() : ''));
      const isStockUnlimited = Boolean(primaryState.is_unlimited_stock) || rawStock.toLowerCase() === 'unlimited' || rawStock.toLowerCase() === 'tanpa batas';
      let isStockValid = false;
      if (isStockUnlimited) {
        isStockValid = true;
      } else if (rawStock !== '') {
        const parsedStock = parseInt(rawStock, 10);
        isStockValid = (!isNaN(parsedStock) && parsedStock >= 0);
      }
      if (!isStockValid) {
        missingItems.push('Stok Produk');
        if (stockInp) invalidTargets.push({ el: stockInp, label: 'Stok Produk' });
      }

      // A.3. Maksimal Jumlah Pembelian
      const maxOrderInp = document.getElementById('input-normal-max-order') || document.getElementById('input-max-order-qty');
      const rawMaxOrder = maxOrderInp ? maxOrderInp.value.trim() : (primaryState.max_order !== null && primaryState.max_order !== undefined ? String(primaryState.max_order).trim() : '');
      const rawLow = rawMaxOrder.toLowerCase();
      const isMaxOrderUnlimited = rawLow === 'tanpa batas' || rawLow === 'unlimited' || (primaryState.max_order_type === 'unlimited' && primaryState.is_unlimited_max_order);
      let isMaxOrderValid = false;

      if (isMaxOrderUnlimited) {
        isMaxOrderValid = true;
      } else if (primaryState.max_order_type === 'per_period') {
        const p = primaryState.max_order_period || {};
        isMaxOrderValid = Boolean(p.start_date && (parseInt(p.max_qty, 10) > 0) && (parseInt(p.days, 10) > 0) && (p.period_type !== 'recurring' || p.end_date));
      } else if (primaryState.max_order_type === 'per_order' || rawLow === 'per pesanan') {
        const parsedMax = parseInt(rawMaxOrder, 10) || primaryState.max_order_qty;
        isMaxOrderValid = (!isNaN(parsedMax) && parsedMax > 0);
      } else if (rawMaxOrder !== '') {
        const parsedMax = parseInt(rawMaxOrder, 10);
        isMaxOrderValid = (!isNaN(parsedMax) && parsedMax > 0);
      }

      if (!isMaxOrderValid) {
        missingItems.push('Maksimal Jumlah Pembelian');
        const moTarget = maxOrderInp || document.getElementById('input-max-order-qty') || document.getElementById('wrapper-max-order-type');
        if (moTarget) invalidTargets.push({ el: moTarget, label: 'Maksimal Jumlah Pembelian' });
      }
    } else {
      // ==========================================================================
      // KASUS B: PRODUK MEMILIKI VARIASI (has_variants === true)
      // ==========================================================================
      const activeVarTiers = [];

      // Tier 1 (Variasi 1)
      activeVarTiers.push({
        tier: 'tier1',
        label: primaryState.variation_labels?.label_tier_1 || 'Variasi 1',
        list: materialsState || [],
        cardId: 'card-variasi-1',
        stockMode: (primaryState.stock_mode_tiers && primaryState.stock_mode_tiers.tier1) || '',
        samePrice: Boolean(primaryState.same_price_tiers && primaryState.same_price_tiers.tier1),
        sameCost: Boolean(primaryState.same_cost_tiers && primaryState.same_cost_tiers.tier1)
      });

      // Tier 2 (Variasi 2)
      if (primaryState.has_variation_2) {
        activeVarTiers.push({
          tier: 'main',
          label: primaryState.variation_labels?.label_tier_2 || 'Variasi 2',
          list: finishingsState.main || [],
          cardId: 'card-variasi-2',
          stockMode: (primaryState.stock_mode_tiers && primaryState.stock_mode_tiers.main) || '',
          samePrice: Boolean(primaryState.same_price_tiers && primaryState.same_price_tiers.main),
          sameCost: Boolean(primaryState.same_cost_tiers && primaryState.same_cost_tiers.main)
        });
      }

      // Tier 3 (Variasi 3)
      if (primaryState.has_variation_2 && primaryState.has_variation_3) {
        activeVarTiers.push({
          tier: 'extra_1',
          label: primaryState.variation_labels?.label_extra_1 || 'Variasi 3',
          list: finishingsState.extra_1 || [],
          cardId: 'card-variasi-3',
          stockMode: (primaryState.stock_mode_tiers && primaryState.stock_mode_tiers.extra_1) || '',
          samePrice: Boolean(primaryState.same_price_tiers && primaryState.same_price_tiers.extra_1),
          sameCost: Boolean(primaryState.same_cost_tiers && primaryState.same_cost_tiers.extra_1)
        });
      }

      // Tier 4 (Variasi 4)
      if (primaryState.has_variation_2 && primaryState.has_variation_3 && primaryState.has_variation_4) {
        activeVarTiers.push({
          tier: 'extra_2',
          label: primaryState.variation_labels?.label_extra_2 || 'Variasi 4',
          list: finishingsState.extra_2 || [],
          cardId: 'card-variasi-4',
          stockMode: (primaryState.stock_mode_tiers && primaryState.stock_mode_tiers.extra_2) || '',
          samePrice: Boolean(primaryState.same_price_tiers && primaryState.same_price_tiers.extra_2),
          sameCost: Boolean(primaryState.same_cost_tiers && primaryState.same_cost_tiers.extra_2)
        });
      }

      // B.1. Validasi Menyeluruh Opsi Varian Tier 1 s.d. Tier 4
      for (const group of activeVarTiers) {
        const validOpts = (group.list || []).filter(opt => opt && !opt.is_default_none && opt.name && opt.name.trim() !== '');

        if (validOpts.length === 0) {
          const titleInfo = getVariationGroupTitleInfo(group.tier);
          const missingMsg = titleInfo.effectiveTitle;

          missingItems.push(missingMsg);
          const firstInp = document.querySelector(\`#\${group.cardId} input[data-field="name"]\`) || document.getElementById(group.cardId);
          if (firstInp) invalidTargets.push({ el: firstInp, label: missingMsg });
          continue;
        }

        const firstRowEl = (group.tier === 'tier1')
          ? document.querySelector('.variation-option-row[data-tier="tier1"][data-idx="0"]')
          : document.querySelector(\`.variation-option-row[data-tier="\${group.tier}"][data-idx="0"]\`);
        const firstPriceInp = firstRowEl?.querySelector('input[data-field="price"]');
        const firstStockInp = firstRowEl?.querySelector('input[data-field="stock"]');
        const firstPriceVal = (firstPriceInp && firstPriceInp.value.trim() !== '') ? firstPriceInp.value.trim() : group.list[0]?.price;
        const firstStockVal = (firstStockInp && firstStockInp.value.trim() !== '') ? firstStockInp.value.trim() : group.list[0]?.stock;

        for (let i = 0; i < validOpts.length; i++) {
          const opt = validOpts[i];
          const optLabel = opt.name.trim();

          const rowEl = (group.tier === 'tier1')
            ? (document.querySelector(\`.variation-option-row[data-tier="tier1"][data-id="\${opt.id}"]\`) || document.querySelector(\`.variation-option-row[data-id="\${opt.id}"]\`))
            : (document.querySelector(\`.variation-option-row[data-tier="\${group.tier}"][data-id="\${opt.id}"]\`) || document.querySelector(\`.variation-option-row[data-id="\${opt.id}"]\`));

          // 1. Validasi Harga Jual (Support Harga "0" / >= 0)
          const priceInp = rowEl?.querySelector('input[data-field="price"]');
          let rawPriceStr = (priceInp && priceInp.value.trim() !== '') ?
            priceInp.value.trim() :
            (opt.price !== undefined && opt.price !== null ? String(opt.price).trim() : '');

          if (group.samePrice && i > 0) {
            rawPriceStr = firstPriceVal !== undefined && firstPriceVal !== null ? String(firstPriceVal).trim() : '';
          }

          const rawPrice = rawPriceStr !== '' ? parseFloat(rawPriceStr) : NaN;
          const isPriceValid = (rawPriceStr !== '' && !isNaN(rawPrice) && rawPrice >= 0);
          if (!isPriceValid) {
            missingItems.push(\`Harga Jual (\${group.label} - \${optLabel})\`);
            const pTarget = priceInp || rowEl || document.getElementById(group.cardId);
            if (pTarget) invalidTargets.push({ el: pTarget, label: \`Harga Jual (\${group.label} - \${optLabel})\` });
          }

          // 2. Validasi Stok Varian
          if (!primaryState.is_unlimited_stock) {
            const stockInp = rowEl?.querySelector('input[data-field="stock"]');
            let rawStock = (stockInp && stockInp.value.trim() !== '') ?
              stockInp.value.trim() :
              (opt.stock !== undefined && opt.stock !== null ? String(opt.stock).trim() : '');

            if (group.stockMode === 'same' && i > 0) {
              rawStock = firstStockVal !== undefined && firstStockVal !== null ? String(firstStockVal).trim() : '';
            }

            const isStockUnlimited = group.stockMode === 'unlimited' || opt.stock === null || rawStock.toLowerCase() === 'unlimited' || rawStock.toLowerCase() === 'tanpa batas';
            let isStockValid = false;
            if (isStockUnlimited) {
              isStockValid = true;
            } else if (rawStock !== '') {
              const parsedStock = parseInt(rawStock, 10);
              isStockValid = (!isNaN(parsedStock) && parsedStock >= 0);
            }
            if (!isStockValid) {
              missingItems.push(\`Stok Produk (\${group.label} - \${optLabel})\`);
              const sTarget = stockInp || rowEl || document.getElementById(group.cardId);
              if (sTarget) invalidTargets.push({ el: sTarget, label: \`Stok Produk (\${group.label} - \${optLabel})\` });
            }
          }
        }
      }

      // B.2. Validasi Ketat Matriks Kombinasi Varian (#combination-matrix-section)
      const validMaterials = (materialsState || []).filter(m => m && m.name && m.name.trim() !== '');
      if (validMaterials.length > 0) {
        const hasV2Deps = Boolean(primaryState.variation_dependencies && primaryState.variation_dependencies.version === 2);
        for (let idx = 0; idx < validMaterials.length; idx++) {
          const mat = validMaterials[idx];
          const var1Name = (mat.name && mat.name.trim() !== '') ? mat.name.trim() : \`Opsi \${idx + 1}\`;

          // 4. Validasi Harga Grosir (Jika Header Aktif)
          if (primaryState.has_wholesale && isMatWholesaleActive(mat)) {
            const wMode = mat.wholesale_mode || (primaryState.wholesale_mode_by_variant && primaryState.wholesale_mode_by_variant[mat.id]);
            const wTiers = mat.wholesale_tiers || (primaryState.wholesale_by_variant && primaryState.wholesale_by_variant[mat.id]) || [];
            const isWValid = (wMode === 'normal' && wTiers.length > 0 && (wTiers[0].price > 0 || wTiers[0].discount > 0)) ||
              (wMode === 'tiered' && wTiers.length > 0 && wTiers.every(t => t.min_qty > 0 && (t.price > 0 || t.discount > 0)));
            if (!isWValid) {
              missingItems.push(\`Harga Grosir (Baris \${var1Name})\`);
              const wTarget = document.querySelector(\`.btn-open-wholesale-modal[data-mat-id="\${mat.id}"]\`) || document.getElementById('combination-matrix-section');
              if (wTarget) invalidTargets.push({ el: wTarget, label: \`Harga Grosir (Baris \${var1Name})\` });
            }
          }

          // 5. Validasi Kelipatan Order (Jika Header Aktif)
          if (primaryState.has_order_multiple) {
            const multInp = document.querySelector(\`.combo-order-multiple-input[data-mat-id="\${mat.id}"]\`);
            const rawVal = multInp ? multInp.value.trim() : (mat.order_multiple !== undefined && mat.order_multiple !== null ? String(mat.order_multiple).trim() : '');
            const isNoMult = rawVal.toLowerCase() === 'tanpa kelipatan';
            const num = parseInt(rawVal.replace(/\\D/g, ''), 10);
            const isNumValid = !isNaN(num) && num >= 2;
            const isMValid = isNoMult || isNumValid;
            if (!isMValid) {
              missingItems.push(\`Kelipatan Order (Baris \${var1Name})\`);
              const mTarget = multInp || document.getElementById('combination-matrix-section');
              if (mTarget) invalidTargets.push({ el: mTarget, label: \`Kelipatan Order (Baris \${var1Name})\` });
            }
          }

          // 6. Validasi Max. Order
          const maxOrderInp = document.querySelector(\`.combo-max-order-input[data-mat-id="\${mat.id}"]\`);
          const rawMaxVal = maxOrderInp ? maxOrderInp.value.trim() : (mat.max_order !== null && mat.max_order !== undefined ? String(mat.max_order).trim() : '');
          const isPlaceholderUnlimited = Boolean(maxOrderInp && maxOrderInp.placeholder === 'Tanpa Batas');
          const isStateUnlimited = Boolean(mat.is_unlimited_max_order || mat.max_order === 'Tanpa Batas' || mat.max_order === 'Unlimited' || (mat.max_order === null && 'is_unlimited_max_order' in mat) || mat.max_order === null);
          const isMaxOrderUnlimited = isPlaceholderUnlimited || (rawMaxVal === '' && isStateUnlimited) || rawMaxVal.toLowerCase() === 'tanpa batas' || rawMaxVal.toLowerCase() === 'unlimited';
          let isMaxOrderValid = false;
          if (isMaxOrderUnlimited) {
            isMaxOrderValid = true;
          } else if (rawMaxVal !== '') {
            const parsedMax = parseInt(rawMaxVal, 10);
            isMaxOrderValid = (!isNaN(parsedMax) && parsedMax > 0);
          }

          if (!isMaxOrderValid) {
            missingItems.push(\`Max. Order (Baris Kombinasi \${var1Name})\`);
            const moTarget = maxOrderInp || document.getElementById('combination-matrix-section');
            if (moTarget) invalidTargets.push({ el: moTarget, label: \`Max. Order (Baris Kombinasi \${var1Name})\` });
          }
        }

        if (hasV2Deps && typeof VariationEngine !== 'undefined') {
          const dagRes = VariationEngine.validateDependencyDAG(getRuntimeProductAdapter());
          if (!dagRes.isValid && Array.isArray(dagRes.errors)) {
            dagRes.errors.forEach(errMsg => {
              missingItems.push(errMsg);
            });
            const matSec = document.getElementById('combination-matrix-section');
            if (matSec) invalidTargets.push({ el: matSec, label: 'Dependensi Variasi' });
          }
        }
      }
    }

    // ==========================================================================
    // KASUS C: VALIDASI LAYANAN EKSTRA (EXTRAS) - Poin 2 & 3 Instruksi
    // ==========================================================================
    const isExtrasActive = Boolean(primaryState.has_extra_service || (finishingsState.extra_3 && finishingsState.extra_3.length > 0));
    if (isExtrasActive) {
      const extraList = finishingsState.extra_3 || [];
      const validExtras = extraList.filter(ex => !ex.is_default_none && ex.name && ex.name.trim() !== '');

      if (primaryState.has_extra_service && validExtras.length === 0) {
        const extraTitleInfo = getVariationGroupTitleInfo('extras');
        const missingMsg = extraTitleInfo.effectiveTitle;
        missingItems.push(missingMsg);
        const exNameInp = document.querySelector('#card-extra-service input[data-field="name"]') || document.getElementById('card-extra-service');
        if (exNameInp) invalidTargets.push({ el: exNameInp, label: missingMsg });
      }

      const stockModeExtras = (primaryState.stock_mode_tiers && primaryState.stock_mode_tiers.extra_3) || '';
      for (let i = 0; i < validExtras.length; i++) {
        const ex = validExtras[i];
        const exLabel = ex.name.trim();
        const rowEl = document.querySelector(\`.variation-option-row[data-tier="extra_3"][data-id="\${ex.id}"]\`) ||
          document.querySelectorAll(\`.variation-option-row[data-tier="extra_3"]\`)[i];

        // 1. Jenis Input
        const typeSel = rowEl?.querySelector('select[data-field="extra_type"]') || rowEl?.querySelector('select.fin-extra-type');
        const rawType = (typeSel?.value || ex.extra_type || '').trim();
        if (!rawType) {
          missingItems.push(\`Jenis Input Extras (\${exLabel})\`);
          const tTarget = typeSel || rowEl || document.getElementById('card-extra-service');
          if (tTarget) invalidTargets.push({ el: tTarget, label: \`Jenis Input Extras (\${exLabel})\` });
        }

        // 2. Harga Satuan (Support Harga "0" / >= 0)
        const priceInp = rowEl?.querySelector('input[data-field="price"]');
        const rawPriceStr = (priceInp && priceInp.value.trim() !== '') ? priceInp.value.trim() : (ex.price !== undefined && ex.price !== null ? String(ex.price).trim() : '');
        const rawPrice = rawPriceStr !== '' ? parseFloat(rawPriceStr) : NaN;
        const isPriceValid = (rawPriceStr !== '' && !isNaN(rawPrice) && rawPrice >= 0);
        if (!isPriceValid) {
          missingItems.push(\`Harga Satuan Extras (\${exLabel})\`);
          const epTarget = priceInp || rowEl || document.getElementById('card-extra-service');
          if (epTarget) invalidTargets.push({ el: epTarget, label: \`Harga Satuan Extras (\${exLabel})\` });
        }

        // 3. Stok Extras
        const stockInp = rowEl?.querySelector('input[data-field="stock"]');
        const rawStock = stockInp ? stockInp.value.trim() : (ex.stock !== null && ex.stock !== undefined ? String(ex.stock).trim() : '');
        const isStockUnlimited = stockModeExtras === 'unlimited' || ex.stock === null || rawStock.toLowerCase() === 'unlimited' || rawStock.toLowerCase() === 'tanpa batas';
        let isStockValid = false;
        if (isStockUnlimited) {
          isStockValid = true;
        } else if (rawStock !== '') {
          const parsedStock = parseInt(rawStock, 10);
          isStockValid = (!isNaN(parsedStock) && parsedStock >= 0);
        }
        if (!isStockValid) {
          missingItems.push(\`Stok Extras (\${exLabel})\`);
          const esTarget = stockInp || rowEl || document.getElementById('card-extra-service');
          if (esTarget) invalidTargets.push({ el: esTarget, label: \`Stok Extras (\${exLabel})\` });
        }
      }
    }

    // Sort invalid targets strictly by DOM order (topmost element first)
    let topmostEl = null;
    let resolvedList = [];
    if (invalidTargets.length > 0) {
      resolvedList = invalidTargets.map(item => {
        let el = item.el;
        if (typeof el === 'string') el = document.querySelector(el);
        if (el && el.id) el = document.getElementById(el.id) || el;
        return (el && el.isConnected) ? el : null;
      }).filter(Boolean);

      if (resolvedList.length > 0) {
        resolvedList.sort((a, b) => {
          if (a === b) return 0;
          const pos = a.compareDocumentPosition(b);
          if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
          if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
          return 0;
        });
        topmostEl = resolvedList[0];
      } else {
        topmostEl = invalidTargets[0].el;
      }
    }

    if (missingItems.length > 0) {
      return {
        allowed: false,
        title: 'Data Produk Belum Lengkap',
        missingItems: missingItems,
        reason: 'Data Produk Belum Lengkap',
        detailMessage: 'Bagian yang belum lengkap: ' + missingItems.join(', '),
        targetEl: topmostEl,
        allTargetEls: resolvedList
      };
    }

    return { allowed: true };
  }`;

// 4. Assemble patched content
const before = content.substring(0, fn1Start);
const after = content.substring(fn3Start);

const patchedContent = before + newFocusFn + '\n\n' + newCanActivateFn + '\n\n  ' + after;
fs.writeFileSync(filePath, patchedContent, 'utf8');
console.log('Successfully applied Task 2.8D patch to js/product-form.js');
