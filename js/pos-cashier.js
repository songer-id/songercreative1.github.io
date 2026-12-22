/**
 * ==============================================================================
 * SONGER CREATIVE - MODUL KASIR POS (TAHAP C: PEMBAYARAN, STOK & STRUK THERMAL)
 * Standar UI/UX seragam dengan Tambah Produk & Daftar Produk:
 *  - Flat white cards (bg-white rounded-lg border-0 shadow-none)
 *  - Kontrol rounded-md border border-slate-300 + aksen var(--color-primary*)
 * ==============================================================================
 */

const PosCashier = (() => {
  let filterState = {
    search: '',
    category_id: 'all'
  };

  let activePosSettings = {
    catalog_mode: 'synced',
    grouping_mode: 'by_pos_name',
    simple_click_mode: 'toggle'
  };

  let posCart = [];
  let cartItemSeq = 1;
  let modalState = null;
  let paymentModalState = null;
  let isMobileCartOpen = false;
  let hasBoundGlobalListeners = false;

  // ============================================================================
  // UTILITIES & FORMATTERS
  // ============================================================================

  function formatIDR(num) {
    if (typeof Utils !== 'undefined' && typeof Utils.formatIDR === 'function') {
      return Utils.formatIDR(num);
    }
    if (isNaN(num) || num === null || num === undefined) return 'Rp0';
    return 'Rp' + Math.round(num).toLocaleString('id-ID');
  }

  function escapeHtml(str) {
    if (typeof Utils !== 'undefined' && typeof Utils.escapeHtml === 'function') {
      return Utils.escapeHtml(str);
    }
    if (!str && str !== 0) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showToast(message, type = 'success') {
    const app = window.AdminApp || window.App;
    if (app && typeof app.showToast === 'function') {
      app.showToast(message, type);
    }
  }

  function formatNumClean(num) {
    if (num === null || num === undefined || isNaN(num)) return '0';
    const fixed = Number(num).toFixed(2);
    return fixed.endsWith('.00') ? String(Math.round(Number(num))) : fixed.replace(/\.?0+$/, '');
  }

  // ============================================================================
  // PRODUCT ADAPTER & NORMALIZATION HELPERS
  // ============================================================================

  function getFullProduct(prodOrId) {
    if (!prodOrId) return null;
    const id = typeof prodOrId === 'string' ? prodOrId : prodOrId.id;
    let base = typeof prodOrId === 'object' ? prodOrId : null;
    if (id && window.DB && typeof DB.getProductById === 'function') {
      const fetched = DB.getProductById(id);
      if (fetched) base = fetched;
    }
    return base;
  }

  function normalizeFinishingsObj(prod) {
    const out = { main: [], extra_1: [], extra_2: [], extra_3: [] };
    if (!prod || !prod.finishings) return out;
    if (!Array.isArray(prod.finishings) && typeof prod.finishings === 'object') {
      out.main = Array.isArray(prod.finishings.main) ? prod.finishings.main : [];
      out.extra_1 = Array.isArray(prod.finishings.extra_1) ? prod.finishings.extra_1 : [];
      out.extra_2 = Array.isArray(prod.finishings.extra_2) ? prod.finishings.extra_2 : [];
      out.extra_3 = Array.isArray(prod.finishings.extra_3) ? prod.finishings.extra_3 : [];
      return out;
    }
    if (Array.isArray(prod.finishings)) {
      prod.finishings.forEach(f => {
        if (!f) return;
        const t = String(f.tier || 'main').toLowerCase();
        if (t === 'extra_1' || t === 'v3' || t === 'tier3') out.extra_1.push(f);
        else if (t === 'extra_2' || t === 'v4' || t === 'tier4') out.extra_2.push(f);
        else if (t === 'extra_3' || t === 'extras') out.extra_3.push(f);
        else out.main.push(f);
      });
    }
    return out;
  }

  function ensureNormalizedProductForEngine(prod) {
    if (!prod) return null;
    const finObj = normalizeFinishingsObj(prod);
    if (!Array.isArray(prod.finishings) && prod.finishings && prod.finishings.main) {
      return prod;
    }
    return Object.assign({}, prod, { finishings: finObj });
  }

  function getActiveMaterials(prod) {
    if (!prod || !Array.isArray(prod.materials)) return [];
    return prod.materials.filter(m =>
      m &&
      String(m.name || '').trim() !== '' &&
      String(m.name || '').trim().toLowerCase() !== 'produk standar' &&
      m.is_active !== false
    );
  }

  function getActiveTierOptions(prod, tierKey) {
    const finObj = normalizeFinishingsObj(prod);
    const list = finObj[tierKey] || [];
    return list.filter(opt =>
      opt &&
      String(opt.name || '').trim() !== '' &&
      !opt.is_default_none &&
      opt.is_active !== false
    );
  }

  function hasCustomDimension(prod) {
    return Boolean(prod && (prod.has_custom_dimension || prod.pricing_model === 'dimension' || prod.pricing_model === 'size'));
  }

  function hasAnyVariationsOrExtras(prod) {
    if (!prod) return false;
    const mats = getActiveMaterials(prod);
    const finObj = normalizeFinishingsObj(prod);
    const hasV2 = Boolean(prod.has_variation_2 && getActiveTierOptions(prod, 'main').length > 0);
    const hasV3 = Boolean(prod.has_variation_3 && getActiveTierOptions(prod, 'extra_1').length > 0);
    const hasV4 = Boolean(prod.has_variation_4 && getActiveTierOptions(prod, 'extra_2').length > 0);
    const hasExtras = Boolean(prod.has_extra_service && getActiveTierOptions(prod, 'extra_3').length > 0);
    const hasMatVariants = Boolean(prod.has_variants || mats.length > 0);
    return hasMatVariants || hasV2 || hasV3 || hasV4 || hasExtras ||
      (Array.isArray(finObj.main) && finObj.main.filter(o => o && !o.is_default_none && o.name).length > 0);
  }

  function isSimplePosProduct(group) {
    if (!group || !Array.isArray(group.sourceProducts) || group.sourceProducts.length !== 1) return false;
    const fullProd = getFullProduct(group.sourceProducts[0]);
    if (!fullProd) return false;
    return !hasCustomDimension(fullProd) && !hasAnyVariationsOrExtras(fullProd);
  }

  function isOptionUnlimitedStock(opt) {
    if (!opt) return false;
    return opt.stock === null || opt.is_unlimited_stock === true || String(opt.stock || '').trim().toLowerCase() === 'unlimited';
  }

  function getOptionNumericStock(opt) {
    if (!opt || isOptionUnlimitedStock(opt)) return null;
    if (opt.stock === undefined || opt.stock === '') return null;
    const parsed = parseInt(opt.stock, 10);
    return isNaN(parsed) ? null : Math.max(0, parsed);
  }

  function getProductSingleNumericStock(prod) {
    if (!prod) return 0;
    if (prod.is_unlimited_stock || prod.stock === null || String(prod.stock || '').trim().toLowerCase() === 'unlimited') {
      return null;
    }
    const parsed = parseInt(prod.stock, 10);
    return isNaN(parsed) ? 0 : Math.max(0, parsed);
  }

  function getVariationLabel(prod, tierKey, fallback) {
    const labels = (prod && prod.variation_labels && typeof prod.variation_labels === 'object') ? prod.variation_labels : {};
    if (tierKey === 'tier1') return String(labels.label_tier_1 || labels.tier1 || fallback || 'Variasi 1').trim();
    if (tierKey === 'main') return String(labels.label_tier_2 || labels.main || fallback || 'Variasi 2').trim();
    if (tierKey === 'extra_1') return String(labels.label_extra_1 || labels.extra_1 || fallback || 'Variasi 3').trim();
    if (tierKey === 'extra_2') return String(labels.label_extra_2 || labels.extra_2 || fallback || 'Variasi 4').trim();
    if (tierKey === 'extra_3') return String(labels.label_extra_3 || labels.extra_3 || fallback || 'Layanan Tambahan').trim();
    return fallback || 'Pilihan';
  }

  // ============================================================================
  // PRICE & STOCK DISPLAY FOR CATALOG CARDS (SINGLE & GROUPED)
  // ============================================================================

  function collectProductPriceBounds(prod) {
    const mats = getActiveMaterials(prod);
    if ((prod.has_variants || mats.length > 0) && mats.length > 0) {
      const prices = mats
        .map(m => parseFloat(m.price))
        .filter(p => !isNaN(p) && p >= 0);
      if (prices.length > 0) {
        return { min: Math.min(...prices), max: Math.max(...prices) };
      }
    }
    const base = (typeof prod?.price === 'number' && !isNaN(prod.price))
      ? prod.price
      : (parseFloat(prod?.price) || 0);
    return { min: base, max: base };
  }

  function getGroupPriceDisplay(group) {
    const mins = [];
    const maxs = [];
    (group.sourceProducts || []).forEach(p => {
      const b = collectProductPriceBounds(p);
      mins.push(b.min);
      maxs.push(b.max);
    });
    if (mins.length === 0) return formatIDR(0);
    const minP = Math.min(...mins);
    const maxP = Math.max(...maxs);
    if (minP !== maxP) {
      return `${formatIDR(minP)} – ${formatIDR(maxP)}`;
    }
    return formatIDR(minP);
  }

  function getProductStockMeta(prod) {
    const stockModeTier1 = prod?.stock_mode_tiers?.tier1 || '';
    const materials = Array.isArray(prod?.materials) ? prod.materials : [];
    const hasExplicitMaterialStock = materials.some(m => m && m.stock !== undefined);
    const hasVariantStock = Boolean((prod?.has_variants || materials.length > 1) && materials.length > 0 && hasExplicitMaterialStock);

    if (hasVariantStock) {
      const unlimitedCount = materials.filter(m => m && isOptionUnlimitedStock(m)).length;
      const numericStocks = materials
        .filter(m => m && !isOptionUnlimitedStock(m))
        .map(m => parseInt(m.stock, 10))
        .filter(n => !isNaN(n) && n >= 0);

      if (unlimitedCount === materials.length) {
        return { text: 'Unlimited', isUnlimited: true, isOutOfStock: false, totalNumeric: 0, badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' };
      }

      const total = numericStocks.reduce((acc, n) => acc + n, 0);
      if (unlimitedCount > 0) {
        return {
          text: total > 0 ? `${total.toLocaleString('id-ID')}+ · Unlimited` : 'Unlimited',
          isUnlimited: true,
          isOutOfStock: false,
          totalNumeric: total,
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
        };
      }

      if (numericStocks.length > 0) {
        return {
          text: `${total.toLocaleString('id-ID')} Stok`,
          isUnlimited: false,
          isOutOfStock: total <= 0,
          totalNumeric: total,
          badgeClass: total <= 0
            ? 'bg-red-50 text-red-700 border-red-200'
            : (total <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200')
        };
      }
    }

    if (prod?.is_unlimited_stock || stockModeTier1 === 'unlimited' || prod?.stock === null) {
      return { text: 'Unlimited', isUnlimited: true, isOutOfStock: false, totalNumeric: 0, badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' };
    }

    const stock = typeof prod?.stock === 'number' && !isNaN(prod.stock) ? prod.stock : (parseInt(prod?.stock, 10) || 0);
    return {
      text: `${stock.toLocaleString('id-ID')} Stok`,
      isUnlimited: false,
      isOutOfStock: stock <= 0,
      totalNumeric: stock,
      badgeClass: stock <= 0
        ? 'bg-red-50 text-red-700 border-red-200'
        : (stock <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200')
    };
  }

  function getGroupStockMeta(group) {
    const prods = group.sourceProducts || [];
    if (prods.length <= 1) return getProductStockMeta(prods[0]);
    const metas = prods.map(getProductStockMeta);
    const hasUnlim = metas.some(m => m.isUnlimited);
    const allOut = metas.every(m => m.isOutOfStock);
    const sumNum = metas.reduce((acc, m) => acc + (m.totalNumeric || 0), 0);

    if (hasUnlim) {
      return {
        text: sumNum > 0 ? `${sumNum.toLocaleString('id-ID')}+ · Unlimited` : 'Unlimited',
        isUnlimited: true,
        isOutOfStock: false,
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
      };
    }
    return {
      text: `${sumNum.toLocaleString('id-ID')} Stok`,
      isUnlimited: false,
      isOutOfStock: allOut || sumNum <= 0,
      badgeClass: (allOut || sumNum <= 0)
        ? 'bg-red-50 text-red-700 border-red-200'
        : (sumNum <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200')
    };
  }

  // ============================================================================
  // CATALOG FILTERING & GROUPING (by_pos_name vs separate)
  // ============================================================================

  function isProductVisibleInPosCatalog(prod, posSettings) {
    if (!prod || prod.status === 'draft' || prod.status === 'paused') return false;
    if (prod.pos_visible === false) return false;
    if (posSettings && posSettings.catalog_mode === 'separated') {
      if (prod.show_in_pos === false || prod.pos_enabled === false) return false;
      if (prod.visibility_channel === 'online_only') return false;
      if (Array.isArray(prod.sales_channels) && prod.sales_channels.length > 0 && !prod.sales_channels.includes('pos')) {
        return false;
      }
    }
    return true;
  }

  function getFilteredSellableProducts() {
    if (!window.DB || typeof DB.getProducts !== 'function') return [];
    const all = DB.getProducts({ status: 'all' }) || [];
    const q = String(filterState.search || '').trim().toLowerCase();
    const catId = String(filterState.category_id || 'all');

    return all.filter(prod => {
      if (!isProductVisibleInPosCatalog(prod, activePosSettings)) return false;
      if (catId !== 'all' && String(prod.category_id || '') !== catId) return false;
      if (q) {
        const matchPos = String(prod.pos_name || '').toLowerCase().includes(q);
        const matchName = String(prod.name || '').toLowerCase().includes(q);
        const matchSku = String(prod.sku || '').toLowerCase().includes(q);
        const matchBarcode = String(prod.barcode || '').toLowerCase().includes(q);
        if (!matchPos && !matchName && !matchSku && !matchBarcode) return false;
      }
      return true;
    });
  }

  function groupCatalogProducts(products, posSettings = activePosSettings) {
    const mode = (posSettings && posSettings.grouping_mode) || 'by_pos_name';
    const list = Array.isArray(products) ? products : [];

    if (mode === 'separate') {
      return list.map(prod => {
        const displayName = String(prod.pos_name || '').trim() || String(prod.name || 'Produk Tanpa Nama').trim();
        return {
          groupKey: `single::${prod.id}`,
          displayName,
          isGroupedCard: false,
          primaryProduct: prod,
          sourceProducts: [prod]
        };
      });
    }

    const buckets = new Map();
    list.forEach(prod => {
      const rawName = String(prod.pos_name || prod.name || prod.id).trim();
      const key = rawName.toLowerCase();
      if (!buckets.has(key)) {
        buckets.set(key, {
          groupKey: `group::${key}`,
          displayName: rawName || 'Produk Tanpa Nama',
          sourceProducts: []
        });
      }
      buckets.get(key).sourceProducts.push(prod);
    });

    return Array.from(buckets.values()).map(bucket => ({
      groupKey: bucket.groupKey,
      displayName: bucket.displayName,
      isGroupedCard: bucket.sourceProducts.length > 1,
      primaryProduct: bucket.sourceProducts[0],
      sourceProducts: bucket.sourceProducts
    }));
  }

  // ============================================================================
  // PROMO, WHOLESALE, RULES & PRICING ENGINE
  // ============================================================================

  function getActivePromoInfo(prod) {
    if (!prod) return { active: false, type: 'none', mode: null, value: 0, label: '' };

    const isDailyEnabled = prod.has_daily_promo !== undefined ? Boolean(prod.has_daily_promo) : Boolean(prod.has_monthly_discount);
    const dailyVal = parseFloat(prod.discount_value) || 0;
    const dailyLabel = String(prod.monthly_promo_label || '').trim();

    if (isDailyEnabled && dailyVal > 0 && dailyLabel !== '') {
      return {
        active: true,
        type: 'daily',
        mode: prod.discount_type === 'nominal' ? 'nominal' : 'percent',
        value: dailyVal,
        label: dailyLabel
      };
    }

    const isMonthlyEnabled = Boolean(prod.auto_monthly_promo || prod.include_in_monthly_promo);
    const monthlyVal = parseFloat(prod.monthly_discount_value) || 0;
    if (isMonthlyEnabled && monthlyVal > 0) {
      return {
        active: true,
        type: 'monthly',
        mode: prod.monthly_discount_type === 'nominal' ? 'nominal' : 'percent',
        value: monthlyVal,
        label: 'Promo Bulanan'
      };
    }

    return { active: false, type: 'none', mode: null, value: 0, label: '' };
  }

  function applyPromoToUnitPrice(price, promoInfo) {
    const p = Math.max(0, Math.round(price || 0));
    if (!promoInfo || !promoInfo.active || p <= 0) {
      return { finalPrice: p, discountPerUnit: 0 };
    }
    let disc = 0;
    if (promoInfo.mode === 'percent') {
      const pct = Math.min(100, Math.max(0, promoInfo.value));
      disc = Math.round((p * pct) / 100);
    } else {
      disc = Math.min(p, Math.round(promoInfo.value));
    }
    return {
      finalPrice: Math.max(0, p - disc),
      discountPerUnit: Math.max(0, disc)
    };
  }

  function isMatWholesaleActive(prod, selectedMat) {
    if (!prod || !prod.has_wholesale) return false;
    if (!selectedMat) return Boolean(prod.has_wholesale);
    if (selectedMat.is_wholesale_enabled !== undefined) return Boolean(selectedMat.is_wholesale_enabled);
    if (prod.wholesale_enabled_by_variant && selectedMat.id && prod.wholesale_enabled_by_variant[selectedMat.id] !== undefined) {
      return Boolean(prod.wholesale_enabled_by_variant[selectedMat.id]);
    }
    return Boolean(
      (Array.isArray(selectedMat.wholesale_tiers) && selectedMat.wholesale_tiers.length > 0) ||
      (selectedMat.id && Array.isArray(prod.wholesale_by_variant?.[selectedMat.id]) && prod.wholesale_by_variant[selectedMat.id].length > 0)
    );
  }

  function resolveRulesForConfig(prod, selectedMat, selectedV2, selectedV3, selectedV4) {
    if (!prod) {
      return {
        min_order: 1,
        max_order: Infinity,
        order_multiple: 1,
        max_stock: null,
        has_wholesale: false,
        wholesale_tiers: [],
        promo: { active: false }
      };
    }

    const t1Id = selectedMat ? selectedMat.id : null;
    const t2Id = selectedV2 ? (selectedV2.id || null) : null;
    const t3Id = selectedV3 ? (selectedV3.id || null) : null;
    const t4Id = selectedV4 ? (selectedV4.id || null) : null;

    // 1. Check Matrix rules if available
    let matrixMatch = null;
    if (Array.isArray(prod.combination_rules) && prod.combination_rules.length > 0) {
      const matches = prod.combination_rules.filter(r => {
        if (!r) return false;
        const m1 = !r.tier1_id || r.tier1_id === '*' || r.tier1_id === t1Id;
        const m2 = !r.tier2_id || r.tier2_id === '*' || r.tier2_id === t2Id;
        const m3 = !r.tier3_id || r.tier3_id === '*' || r.tier3_id === t3Id;
        const m4 = !r.tier4_id || r.tier4_id === '*' || r.tier4_id === t4Id;
        return m1 && m2 && m3 && m4;
      });
      if (matches.length > 0) {
        matches.sort((a, b) => {
          const sa = (a.tier1_id && a.tier1_id !== '*' ? 1 : 0) + (a.tier2_id && a.tier2_id !== '*' ? 1 : 0) + (a.tier3_id && a.tier3_id !== '*' ? 1 : 0) + (a.tier4_id && a.tier4_id !== '*' ? 1 : 0);
          const sb = (b.tier1_id && b.tier1_id !== '*' ? 1 : 0) + (b.tier2_id && b.tier2_id !== '*' ? 1 : 0) + (b.tier3_id && b.tier3_id !== '*' ? 1 : 0) + (b.tier4_id && b.tier4_id !== '*' ? 1 : 0);
          return sb - sa;
        });
        matrixMatch = matches[0];
      }
    }

    // 2. Min Order
    let minOrder = Math.max(1, parseInt(prod.min_order, 10) || 1);
    if (selectedMat && selectedMat.min_order && parseInt(selectedMat.min_order, 10) > 0) {
      minOrder = Math.max(minOrder, parseInt(selectedMat.min_order, 10));
    }
    if (matrixMatch && matrixMatch.min_order && parseInt(matrixMatch.min_order, 10) > 0) {
      minOrder = Math.max(1, parseInt(matrixMatch.min_order, 10));
    }

    // 3. Max Order (order rule)
    let maxOrder = Infinity;
    if (matrixMatch && matrixMatch.max_order !== undefined && matrixMatch.max_order !== null && matrixMatch.max_order !== '') {
      const s = String(matrixMatch.max_order).toLowerCase();
      if (s !== 'tanpa batas' && s !== 'unlimited') {
        const parsed = parseInt(matrixMatch.max_order, 10);
        if (!isNaN(parsed) && parsed > 0) maxOrder = parsed;
      }
    } else if (selectedMat && selectedMat.max_order_type === 'per_period' && selectedMat.max_order_period?.max_qty > 0) {
      maxOrder = parseInt(selectedMat.max_order_period.max_qty, 10);
    } else if (selectedMat && selectedMat.max_order_type === 'unlimited') {
      maxOrder = Infinity;
    } else if (selectedMat && selectedMat.is_unlimited_max_order) {
      maxOrder = Infinity;
    } else if (selectedMat && selectedMat.max_order !== undefined && selectedMat.max_order !== null && selectedMat.max_order !== '') {
      const s = String(selectedMat.max_order).toLowerCase();
      if (s !== 'tanpa batas' && s !== 'unlimited') {
        const parsed = parseInt(selectedMat.max_order, 10);
        if (!isNaN(parsed) && parsed > 0) maxOrder = parsed;
      }
    } else if (prod.max_order_type === 'per_order' && prod.max_order_qty !== null && parseInt(prod.max_order_qty, 10) > 0) {
      maxOrder = parseInt(prod.max_order_qty, 10);
    } else if (prod.max_order_type === 'per_period' && prod.max_order_period?.max_qty && parseInt(prod.max_order_period.max_qty, 10) > 0) {
      maxOrder = parseInt(prod.max_order_period.max_qty, 10);
    } else if (prod.max_order !== undefined && prod.max_order !== null && prod.max_order !== '' && parseInt(prod.max_order, 10) > 0) {
      maxOrder = parseInt(prod.max_order, 10);
    }

    // 4. Stock Cap (tier 1 / single / downstream)
    let maxStock = null;
    const stockCandidates = [];
    if (selectedMat) {
      const ms = getOptionNumericStock(selectedMat);
      if (ms !== null) stockCandidates.push(ms);
    } else if (!prod.has_variants) {
      const ss = getProductSingleNumericStock(prod);
      if (ss !== null) stockCandidates.push(ss);
    }
    [selectedV2, selectedV3, selectedV4].forEach(opt => {
      if (opt) {
        const os = getOptionNumericStock(opt);
        if (os !== null) stockCandidates.push(os);
      }
    });
    if (stockCandidates.length > 0) {
      maxStock = Math.min(...stockCandidates);
    }

    // 5. Order Multiple
    let orderMultiple = 1;
    if (matrixMatch && matrixMatch.order_multiple && parseInt(matrixMatch.order_multiple, 10) >= 2) {
      orderMultiple = parseInt(matrixMatch.order_multiple, 10);
    } else if (prod.has_order_multiple) {
      if (selectedMat) {
        const rawM = selectedMat.order_multiple;
        if (rawM === 'Tanpa Kelipatan' || selectedMat.order_multiple_type === 'none') {
          orderMultiple = 1;
        } else if (rawM !== null && rawM !== undefined && parseInt(rawM, 10) >= 2) {
          orderMultiple = parseInt(rawM, 10);
        } else if (t1Id && prod.order_multiples_by_variant && prod.order_multiples_by_variant[t1Id] !== undefined) {
          const v = prod.order_multiples_by_variant[t1Id];
          orderMultiple = (v === 'Tanpa Kelipatan' || parseInt(v, 10) <= 1) ? 1 : parseInt(v, 10);
        } else if (selectedMat.order_multiple_value && parseInt(selectedMat.order_multiple_value, 10) >= 2) {
          orderMultiple = parseInt(selectedMat.order_multiple_value, 10);
        } else {
          orderMultiple = parseInt(prod.order_multiple_value, 10) || 1;
        }
      } else {
        orderMultiple = parseInt(prod.order_multiple_value, 10) || 1;
      }
    } else if (selectedMat && selectedMat.step_multiplier) {
      orderMultiple = parseInt(selectedMat.step_multiplier, 10) || 1;
    }
    if (orderMultiple < 1 || isNaN(orderMultiple)) orderMultiple = 1;

    // 6. Wholesale Tiers
    const rowWholesaleActive = isMatWholesaleActive(prod, selectedMat);
    let wholesaleTiers = [];
    if (rowWholesaleActive) {
      if (matrixMatch && Array.isArray(matrixMatch.wholesale_tiers) && matrixMatch.wholesale_tiers.length > 0) {
        wholesaleTiers = matrixMatch.wholesale_tiers;
      } else if (t1Id && prod.wholesale_by_variant && Array.isArray(prod.wholesale_by_variant[t1Id]) && prod.wholesale_by_variant[t1Id].length > 0) {
        wholesaleTiers = prod.wholesale_by_variant[t1Id];
      } else if (selectedMat && Array.isArray(selectedMat.wholesale_tiers) && selectedMat.wholesale_tiers.length > 0) {
        wholesaleTiers = selectedMat.wholesale_tiers;
      } else if (!selectedMat && Array.isArray(prod.wholesale_tiers)) {
        wholesaleTiers = prod.wholesale_tiers;
      }
    }

    return {
      min_order: minOrder,
      max_order: maxOrder,
      order_multiple: orderMultiple,
      max_stock: maxStock,
      has_wholesale: Boolean(rowWholesaleActive && wholesaleTiers.length > 0),
      wholesale_tiers: wholesaleTiers,
      promo: getActivePromoInfo(prod)
    };
  }

  function getOptionDimRule(opt) {
    if (!opt) return { calc_mode: 'flat', dim_add_val: 0, dim_add_side: 'top' };
    return {
      calc_mode: opt.dim_calc_mode || opt.calc_mode || 'flat',
      dim_add_val: parseFloat(opt.dim_add_val) || 0,
      dim_add_side: opt.dim_add_side || 'top'
    };
  }

  function getDefaultMinAreaThreshold(unit) {
    if (unit === 'cm') return 100;
    if (unit === 'mm') return 10000;
    return 1;
  }

  function calculateConfigUnitPricing(prod, opts = {}) {
    const {
      selectedMat = null,
      selectedV2 = null,
      selectedV3 = null,
      selectedV4 = null,
      activeExtras = [], // array of { opt, qty }
      dimLength = 0,
      dimWidth = 0,
      qty = 1,
      rules = null
    } = opts;

    const effRules = rules || resolveRulesForConfig(prod, selectedMat, selectedV2, selectedV3, selectedV4);
    const isDim = hasCustomDimension(prod);

    let normalUnitBeforePromo = 0;
    let baseComponentPrice = 0;
    let addonsPrice = 0;
    let dimSummaryText = '';
    let isDimValid = true;

    if (isDim) {
      const dimUnit = prod.dimension_unit || prod.custom_dimension_unit || 'meter';
      let factor = 1;
      if (dimUnit === 'cm') factor = 0.01;
      else if (dimUnit === 'mm') factor = 0.001;
      const areaUnitLabel = dimUnit === 'cm' ? 'cm²' : (dimUnit === 'mm' ? 'mm²' : 'm²');

      const pRaw = parseFloat(dimLength);
      const lRaw = parseFloat(dimWidth);
      if (isNaN(pRaw) || isNaN(lRaw) || pRaw <= 0 || lRaw <= 0) {
        isDimValid = false;
      } else {
        const mainComp = prod.dimension_main_component || (prod.has_variants ? 'tier1' : 'single');
        let mainOptPrice = 0;
        if (mainComp === 'single') {
          mainOptPrice = parseFloat(prod.price) || (selectedMat ? parseFloat(selectedMat.price) || 0 : 0);
        } else if (mainComp === 'tier1') {
          mainOptPrice = selectedMat ? (parseFloat(selectedMat.price) || 0) : (parseFloat(prod.price) || 0);
        } else if (mainComp === 'main' && selectedV2) {
          mainOptPrice = parseFloat(selectedV2.price) || 0;
        } else if (mainComp === 'extra_1' && selectedV3) {
          mainOptPrice = parseFloat(selectedV3.price) || 0;
        } else if (mainComp === 'extra_2' && selectedV4) {
          mainOptPrice = parseFloat(selectedV4.price) || 0;
        }

        const otherItems = [];
        if (mainComp !== 'single' && mainComp !== 'tier1' && selectedMat) otherItems.push({ opt: selectedMat, qty: 1 });
        if (mainComp !== 'main' && selectedV2) otherItems.push({ opt: selectedV2, qty: 1 });
        if (mainComp !== 'extra_1' && selectedV3) otherItems.push({ opt: selectedV3, qty: 1 });
        if (mainComp !== 'extra_2' && selectedV4) otherItems.push({ opt: selectedV4, qty: 1 });
        activeExtras.forEach(ae => otherItems.push({ opt: ae.opt, qty: ae.qty || 1 }));

        let pEff = pRaw;
        let lEff = lRaw;
        let directAreaAdd = 0;
        otherItems.forEach(item => {
          const r = getOptionDimRule(item.opt);
          if (r.calc_mode === 'add_dim') {
            const val = r.dim_add_val;
            const side = r.dim_add_side || 'p_l';
            if (side === 'top' || side === 'bottom' || side === 'top_bottom' || side === 'p') pEff += val;
            else if (side === 'side_one' || side === 'left_right' || side === 'l') lEff += val;
            else if (side === 'area_add') directAreaAdd += (val * factor * factor);
            else { pEff += val; lEff += val; }
          }
        });

        const unitAreaEff = (pEff * lEff) + (factor > 0 ? (directAreaAdd / (factor * factor)) : 0);
        const isMinOne = Boolean(prod.dim_min_one_price);
        let minTh = (prod.min_area_threshold !== undefined && prod.min_area_threshold !== null && prod.min_area_threshold !== '')
          ? parseFloat(prod.min_area_threshold)
          : null;
        if (isMinOne && (minTh === null || isNaN(minTh) || minTh <= 0)) {
          minTh = getDefaultMinAreaThreshold(dimUnit);
        }
        const minCh = (prod.min_area_charge_value !== undefined && prod.min_area_charge_value !== null && prod.min_area_charge_value !== '')
          ? parseFloat(prod.min_area_charge_value)
          : minTh;

        const isRounded = Boolean(isMinOne && minTh && unitAreaEff > 0 && unitAreaEff < minTh);
        const chargedUnitArea = isRounded ? (minCh > 0 ? minCh : minTh) : unitAreaEff;
        const areaFactorM2 = chargedUnitArea * (factor * factor);

        baseComponentPrice = mainOptPrice * areaFactorM2;

        otherItems.forEach(item => {
          const r = getOptionDimRule(item.opt);
          const optP = parseFloat(item.opt.price) || 0;
          const qMult = item.qty || 1;
          if (r.calc_mode === 'area') {
            addonsPrice += (optP * areaFactorM2 * qMult);
          } else if (r.calc_mode === 'side_length') {
            const pLen = pRaw * factor;
            const lLen = lRaw * factor;
            const side = r.dim_add_side || 'top';
            let sideMult = pLen;
            if (side === 'top_bottom') sideMult = 2 * pLen;
            else if (side === 'side_one') sideMult = lLen;
            else if (side === 'left_right') sideMult = 2 * lLen;
            else if (side === 'perimeter') sideMult = 2 * (pLen + lLen);
            addonsPrice += (sideMult * optP * qMult);
          } else {
            addonsPrice += (optP * qMult);
          }
        });

        normalUnitBeforePromo = Math.round(baseComponentPrice + addonsPrice);
        dimSummaryText = `Luas: ${formatNumClean(unitAreaEff)} ${areaUnitLabel}`;
        if (isRounded) {
          dimSummaryText += ` (Dihitung min. ${formatNumClean(chargedUnitArea)} ${areaUnitLabel})`;
        }
      }
    } else {
      // Standard (non-dimension) product pricing
      if (selectedMat) {
        baseComponentPrice = parseFloat(selectedMat.price) || 0;
      } else {
        baseComponentPrice = parseFloat(prod?.price) || 0;
      }

      [selectedV2, selectedV3, selectedV4].forEach(opt => {
        if (opt) addonsPrice += (parseFloat(opt.price) || 0);
      });
      activeExtras.forEach(ae => {
        addonsPrice += ((parseFloat(ae.opt.price) || 0) * (ae.qty || 1));
      });

      normalUnitBeforePromo = Math.round(baseComponentPrice + addonsPrice);
    }

    // Apply Wholesale Tiers (price-based or discount-based)
    let unitAfterWholesale = normalUnitBeforePromo;
    let wholesaleDiscountPerUnit = 0;
    let matchedWholesaleTier = null;

    if (isDimValid && effRules.has_wholesale && Array.isArray(effRules.wholesale_tiers) && effRules.wholesale_tiers.length > 0) {
      const sorted = effRules.wholesale_tiers
        .filter(t => t && parseInt(t.min_qty, 10) > 0)
        .slice()
        .sort((a, b) => parseInt(a.min_qty, 10) - parseInt(b.min_qty, 10));

      for (let i = sorted.length - 1; i >= 0; i--) {
        const t = sorted[i];
        const minQ = parseInt(t.min_qty, 10);
        const maxQ = (t.max_qty !== undefined && t.max_qty !== null && t.max_qty !== '') ? parseInt(t.max_qty, 10) : Infinity;
        if (qty >= minQ && qty <= maxQ) {
          matchedWholesaleTier = t;
          break;
        }
      }

      if (matchedWholesaleTier) {
        if (matchedWholesaleTier.price !== undefined && matchedWholesaleTier.price !== null && matchedWholesaleTier.price !== '' && !isNaN(parseFloat(matchedWholesaleTier.price))) {
          const tierPrice = parseFloat(matchedWholesaleTier.price);
          const candidateUnit = isDim
            ? Math.round((tierPrice / Math.max(1, parseFloat(selectedMat?.price || prod?.price || tierPrice))) * baseComponentPrice + addonsPrice)
            : Math.round(tierPrice + addonsPrice);
          if (candidateUnit < normalUnitBeforePromo) {
            wholesaleDiscountPerUnit = normalUnitBeforePromo - candidateUnit;
            unitAfterWholesale = candidateUnit;
          }
        } else if (matchedWholesaleTier.discount !== undefined && !isNaN(parseFloat(matchedWholesaleTier.discount))) {
          const disc = Math.min(normalUnitBeforePromo, Math.round(parseFloat(matchedWholesaleTier.discount)));
          wholesaleDiscountPerUnit = Math.max(0, disc);
          unitAfterWholesale = Math.max(0, normalUnitBeforePromo - wholesaleDiscountPerUnit);
        }
      }
    }

    // Apply Active Promo on top of unit price after wholesale
    const promoRes = applyPromoToUnitPrice(unitAfterWholesale, effRules.promo);
    const finalUnitPrice = promoRes.finalPrice;
    const promoDiscountPerUnit = promoRes.discountPerUnit;
    const totalUnitDiscount = wholesaleDiscountPerUnit + promoDiscountPerUnit;

    return {
      isDimValid,
      dimSummaryText,
      normalUnitPrice: normalUnitBeforePromo,
      unitAfterWholesale,
      wholesaleDiscountPerUnit,
      matchedWholesaleTier,
      promoInfo: effRules.promo,
      promoDiscountPerUnit,
      totalUnitDiscount,
      finalUnitPrice,
      lineSubtotalNormal: normalUnitBeforePromo * qty,
      lineTotalDiscount: totalUnitDiscount * qty,
      lineSubtotalNet: finalUnitPrice * qty
    };
  }

  // ============================================================================
  // VARIATION ENGINE DEPENDENCY ADAPTER
  // ============================================================================

  function getTierCompatibility(prod, tierKey, currentSelections) {
    const engineProd = ensureNormalizedProductForEngine(prod);
    const activeOpts = getActiveTierOptions(prod, tierKey);
    if (activeOpts.length === 0) {
      return { isSkipped: true, allowedOptions: [], isPendingParent: false };
    }

    if (typeof window.VariationEngine !== 'undefined' && typeof window.VariationEngine.resolveEffectiveAllowedOptions === 'function') {
      const res = window.VariationEngine.resolveEffectiveAllowedOptions(engineProd, tierKey, currentSelections);
      if (res.isSkipped) {
        return { isSkipped: true, allowedOptions: [], isPendingParent: false };
      }
      if (res.isPendingParent) {
        return { isSkipped: false, allowedOptions: [], isPendingParent: true };
      }
      if (res.isSpecific && Array.isArray(res.allowedIds)) {
        const allowedSet = new Set(res.allowedIds.map(String));
        const filtered = activeOpts.filter((opt, idx) => allowedSet.has(String(opt.id || opt.name || idx)));
        return { isSkipped: false, allowedOptions: filtered, isPendingParent: false };
      }
      return { isSkipped: false, allowedOptions: activeOpts, isPendingParent: false };
    }

    // Fallback when VariationEngine is absent
    if (currentSelections && currentSelections.tier1 && prod.specific_options_map && prod.specific_options_map[currentSelections.tier1]) {
      const allowedIds = prod.specific_options_map[currentSelections.tier1][tierKey];
      if (Array.isArray(allowedIds)) {
        const set = new Set(allowedIds.map(String));
        return {
          isSkipped: false,
          allowedOptions: activeOpts.filter((o, idx) => set.has(String(o.id || idx))),
          isPendingParent: false
        };
      }
    }
    return { isSkipped: false, allowedOptions: activeOpts, isPendingParent: false };
  }

  function findValidInitialSelections(prod, selectedMat) {
    const t1Id = selectedMat ? selectedMat.id : null;
    const sel = { tier1: t1Id, main: null, extra_1: null, extra_2: null };

    if (prod.has_variation_2) {
      const c2 = getTierCompatibility(prod, 'main', sel);
      if (!c2.isSkipped && c2.allowedOptions.length > 0) {
        const firstInStock = c2.allowedOptions.find(o => {
          const st = getOptionNumericStock(o);
          return st === null || st > 0;
        }) || c2.allowedOptions[0];
        sel.main = firstInStock.id || firstInStock.name;
      }
    }
    if (prod.has_variation_3) {
      const c3 = getTierCompatibility(prod, 'extra_1', sel);
      if (!c3.isSkipped && c3.allowedOptions.length > 0) {
        const firstInStock = c3.allowedOptions.find(o => {
          const st = getOptionNumericStock(o);
          return st === null || st > 0;
        }) || c3.allowedOptions[0];
        sel.extra_1 = firstInStock.id || firstInStock.name;
      }
    }
    if (prod.has_variation_4) {
      const c4 = getTierCompatibility(prod, 'extra_2', sel);
      if (!c4.isSkipped && c4.allowedOptions.length > 0) {
        const firstInStock = c4.allowedOptions.find(o => {
          const st = getOptionNumericStock(o);
          return st === null || st > 0;
        }) || c4.allowedOptions[0];
        sel.extra_2 = firstInStock.id || firstInStock.name;
      }
    }
    return sel;
  }

  // ============================================================================
  // CART OPERATIONS & QUANTITY GUARD
  // ============================================================================

  function validateQtyAgainstRules(qty, rules, isAbsolute = false) {
    const minQ = Math.max(1, rules.min_order || 1);
    const maxOrder = rules.max_order || Infinity;
    const maxStock = (rules.max_stock !== null && rules.max_stock !== undefined) ? rules.max_stock : Infinity;
    const mult = Math.max(1, rules.order_multiple || 1);

    if (maxStock <= 0) {
      return { valid: false, message: 'Stok produk/varian sedang habis.' };
    }
    if (qty < minQ) {
      return { valid: false, message: `Minimal pemesanan adalah ${minQ} pcs.` };
    }
    if (qty > maxStock) {
      return { valid: false, message: `Stok tersisa hanya ${maxStock} pcs.` };
    }
    if (qty > maxOrder) {
      return { valid: false, message: `Maksimal pemesanan adalah ${maxOrder} pcs.` };
    }
    if (isAbsolute && mult > 1 && qty % mult !== 0) {
      return { valid: false, message: `Jumlah pesanan wajib kelipatan ${mult} pcs.` };
    }
    return { valid: true };
  }

  function recalcCartItem(item) {
    const fullProd = getFullProduct(item.source_product_id);
    if (!fullProd) {
      item.subtotal = Math.round(item.unit_price * item.qty);
      return;
    }

    const mats = getActiveMaterials(fullProd);
    const selectedMat = item.selections?.tier1Id ? mats.find(m => String(m.id) === String(item.selections.tier1Id)) || null : null;
    const v2List = getActiveTierOptions(fullProd, 'main');
    const selectedV2 = item.selections?.tier2Id ? v2List.find(o => String(o.id || o.name) === String(item.selections.tier2Id)) || null : null;
    const v3List = getActiveTierOptions(fullProd, 'extra_1');
    const selectedV3 = item.selections?.tier3Id ? v3List.find(o => String(o.id || o.name) === String(item.selections.tier3Id)) || null : null;
    const v4List = getActiveTierOptions(fullProd, 'extra_2');
    const selectedV4 = item.selections?.tier4Id ? v4List.find(o => String(o.id || o.name) === String(item.selections.tier4Id)) || null : null;

    const exList = getActiveTierOptions(fullProd, 'extra_3');
    const activeExtras = [];
    if (Array.isArray(item.selections?.extras)) {
      item.selections.extras.forEach(selEx => {
        const found = exList.find(o => String(o.id || o.name) === String(selEx.id));
        if (found) activeExtras.push({ opt: found, qty: selEx.qty || 1 });
      });
    }

    const rules = resolveRulesForConfig(fullProd, selectedMat, selectedV2, selectedV3, selectedV4);
    const pricing = calculateConfigUnitPricing(fullProd, {
      selectedMat,
      selectedV2,
      selectedV3,
      selectedV4,
      activeExtras,
      dimLength: item.selections?.dimLength || 0,
      dimWidth: item.selections?.dimWidth || 0,
      qty: item.qty,
      rules
    });

    item.rules = rules;
    item.normal_unit_price = pricing.normalUnitPrice;
    item.unit_price = pricing.finalUnitPrice;
    item.wholesale_discount_per_unit = pricing.wholesaleDiscountPerUnit;
    item.promo_discount_per_unit = pricing.promoDiscountPerUnit;
    item.total_discount_per_unit = pricing.totalUnitDiscount;
    item.line_discount = pricing.lineTotalDiscount;
    item.line_subtotal_normal = pricing.lineSubtotalNormal;
    item.subtotal = pricing.lineSubtotalNet;
    item.promo_label = pricing.promoInfo?.active ? pricing.promoInfo.label : '';
    item.wholesale_applied = Boolean(pricing.matchedWholesaleTier);
  }

  function addOrMergeCartItem(payload) {
    const cleanNote = String(payload.note || '').trim();
    const signature = JSON.stringify({
      sid: payload.source_product_id,
      sel: payload.selections || {},
      note: cleanNote
    });

    const existing = posCart.find(ci => ci.signature === signature);
    if (existing) {
      const nextQty = existing.qty + payload.qty;
      const check = validateQtyAgainstRules(nextQty, payload.rules, true);
      if (!check.valid) {
        showToast(check.message, 'warning');
        return false;
      }
      existing.qty = nextQty;
      recalcCartItem(existing);
      return true;
    }

    const newItem = {
      cartId: `ci_${cartItemSeq++}`,
      signature,
      source_product_id: payload.source_product_id,
      product_id: payload.source_product_id,
      display_name: payload.display_name,
      full_name: payload.full_name || payload.display_name,
      image_url: payload.image_url || '',
      spec_summary: payload.spec_summary || '',
      note: cleanNote,
      selections: payload.selections || {},
      qty: payload.qty,
      rules: payload.rules,
      normal_unit_price: 0,
      unit_price: 0,
      wholesale_discount_per_unit: 0,
      promo_discount_per_unit: 0,
      total_discount_per_unit: 0,
      line_discount: 0,
      line_subtotal_normal: 0,
      subtotal: 0,
      promo_label: '',
      wholesale_applied: false
    };
    recalcCartItem(newItem);
    posCart.push(newItem);
    return true;
  }

  function handleSimpleProductClick(prod) {
    const fullProd = getFullProduct(prod);
    if (!fullProd) return;

    const rules = resolveRulesForConfig(fullProd, null, null, null, null);
    const mode = activePosSettings.simple_click_mode || 'toggle';
    const matchingItems = posCart.filter(ci => String(ci.source_product_id) === String(fullProd.id));
    const displayName = String(fullProd.pos_name || '').trim() || String(fullProd.name || 'Produk').trim();

    if (mode === 'toggle' && matchingItems.length > 0) {
      const target = matchingItems[0];
      if (matchingItems.length === 1 && target.qty === 1 && !String(target.note || '').trim()) {
        posCart = posCart.filter(ci => ci.cartId !== target.cartId);
        render();
        return;
      }
      showToast(`"${displayName}" memiliki jumlah > 1 atau catatan. Ubah/hapus langsung dari keranjang.`, 'warning');
      return;
    }

    const step = Math.max(1, rules.order_multiple || 1);
    const cleanExisting = matchingItems.find(ci => !String(ci.note || '').trim());

    if (mode === 'increment' && cleanExisting) {
      const nextQty = cleanExisting.qty + step;
      const check = validateQtyAgainstRules(nextQty, rules, true);
      if (!check.valid) {
        showToast(check.message, 'warning');
        return;
      }
      cleanExisting.qty = nextQty;
      recalcCartItem(cleanExisting);
      render();
      return;
    }

    const initialQty = Math.max(1, rules.min_order || 1);
    const alignedQty = (rules.order_multiple > 1 && initialQty % rules.order_multiple !== 0)
      ? Math.ceil(initialQty / rules.order_multiple) * rules.order_multiple
      : initialQty;

    const check = validateQtyAgainstRules(alignedQty, rules, true);
    if (!check.valid) {
      showToast(check.message, 'warning');
      return;
    }

    addOrMergeCartItem({
      source_product_id: fullProd.id,
      display_name: displayName,
      full_name: fullProd.name,
      image_url: fullProd.image_url || '',
      spec_summary: '',
      note: '',
      selections: {},
      qty: alignedQty,
      rules
    });
    render();
  }

  function updateCartItemQty(cartId, deltaOrAbsolute, isAbsolute = false) {
    const item = posCart.find(ci => ci.cartId === cartId);
    if (!item) return;
    const fullProd = getFullProduct(item.source_product_id);
    const rules = item.rules || (fullProd ? resolveRulesForConfig(fullProd, null, null, null, null) : { min_order: 1, max_order: Infinity, order_multiple: 1, max_stock: null });
    const step = Math.max(1, rules.order_multiple || 1);

    let nextQty = isAbsolute
      ? parseInt(deltaOrAbsolute, 10)
      : item.qty + (deltaOrAbsolute > 0 ? step : -step);

    if (isNaN(nextQty)) return;

    if (!isAbsolute && deltaOrAbsolute < 0 && nextQty < Math.max(1, rules.min_order || 1)) {
      posCart = posCart.filter(ci => ci.cartId !== cartId);
      render();
      return;
    }

    if (nextQty <= 0) {
      posCart = posCart.filter(ci => ci.cartId !== cartId);
      render();
      return;
    }

    const check = validateQtyAgainstRules(nextQty, rules, isAbsolute);
    if (!check.valid) {
      showToast(check.message, 'warning');
      render();
      return;
    }

    item.qty = nextQty;
    recalcCartItem(item);
    render();
  }

  function removeCartItem(cartId) {
    posCart = posCart.filter(ci => ci.cartId !== cartId);
    render();
  }

  function clearCart() {
    if (posCart.length === 0) return;
    posCart = [];
    render();
  }

  // ============================================================================
  // MODAL KONFIGURASI PRODUK ALA PDP (#modal-pos-product-config)
  // ============================================================================

  function buildCombinedTier1Options(group) {
    const list = [];
    (group.sourceProducts || []).forEach(sp => {
      const fullProd = getFullProduct(sp);
      if (!fullProd) return;
      const mats = getActiveMaterials(fullProd);
      if ((fullProd.has_variants || mats.length > 0) && mats.length > 0) {
        mats.forEach((m, idx) => {
          const optId = m.id || `mat_${idx}`;
          const st = getOptionNumericStock(m);
          list.push({
            optionKey: `${fullProd.id}::${optId}`,
            source_product_id: fullProd.id,
            matId: optId,
            mat: m,
            label: m.name.trim(),
            sublabel: group.isGroupedCard ? (fullProd.name || '') : '',
            price: parseFloat(m.price) || 0,
            stock: st,
            isOutOfStock: st !== null && st <= 0,
            isSingleFallback: false
          });
        });
      } else {
        const st = getProductSingleNumericStock(fullProd);
        list.push({
          optionKey: `${fullProd.id}::__single__`,
          source_product_id: fullProd.id,
          matId: null,
          mat: null,
          label: fullProd.name || fullProd.pos_name || 'Standar',
          sublabel: group.isGroupedCard ? 'Produk Satuan' : '',
          price: parseFloat(fullProd.price) || 0,
          stock: st,
          isOutOfStock: st !== null && st <= 0,
          isSingleFallback: true
        });
      }
    });
    return list;
  }

  function initSourceSpecificModalSelections(fullProd, selectedMat) {
    const initialSel = findValidInitialSelections(fullProd, selectedMat);
    const extrasMap = {};
    const extrasQtyMap = {};

    if (fullProd.has_extra_service) {
      getActiveTierOptions(fullProd, 'extra_3').forEach((ex, idx) => {
        const exId = ex.id || ex.name || `ex_${idx}`;
        const xt = String(ex.extra_type || '').toLowerCase();
        if (xt === 'direct' || xt === 'langsung proses') {
          extrasMap[exId] = true;
        }
        if (xt === 'qty') {
          extrasQtyMap[exId] = 0;
        }
      });
    }

    const rules = resolveRulesForConfig(fullProd, selectedMat, null, null, null);
    let startQty = Math.max(1, rules.min_order || 1);
    if (rules.order_multiple > 1 && startQty % rules.order_multiple !== 0) {
      startQty = Math.ceil(startQty / rules.order_multiple) * rules.order_multiple;
    }

    // Default P x L if custom dimension
    let dimL = '';
    let dimW = '';
    if (hasCustomDimension(fullProd)) {
      const suggs = Array.isArray(fullProd.custom_dimension_suggestions) ? fullProd.custom_dimension_suggestions : [];
      if (suggs.length > 0 && suggs[0]) {
        const s0 = suggs[0];
        if (typeof s0 === 'object' && s0.p && s0.l) {
          dimL = String(s0.p);
          dimW = String(s0.l);
        } else if (typeof s0 === 'string' && s0.includes('x')) {
          const parts = s0.toLowerCase().split('x').map(x => parseFloat(x.trim()));
          if (parts[0] > 0 && parts[1] > 0) {
            dimL = String(parts[0]);
            dimW = String(parts[1]);
          }
        }
      }
      if (!dimL || !dimW) {
        const unit = fullProd.dimension_unit || fullProd.custom_dimension_unit || 'meter';
        dimL = unit === 'cm' ? '100' : '1';
        dimW = unit === 'cm' ? '100' : '1';
      }
    }

    return {
      selectedTier2Id: initialSel.main,
      selectedTier3Id: initialSel.extra_1,
      selectedTier4Id: initialSel.extra_2,
      selectedExtras: extrasMap,
      extrasQty: extrasQtyMap,
      dimLength: dimL,
      dimWidth: dimW,
      qty: startQty
    };
  }

  function openProductConfigModal(group) {
    if (!group || !group.sourceProducts || group.sourceProducts.length === 0) return;

    const combinedTier1 = buildCombinedTier1Options(group);
    const showTier1Grid = group.isGroupedCard || combinedTier1.some(o => !o.isSingleFallback);

    let defaultOpt = null;
    if (combinedTier1.length > 0) {
      defaultOpt = combinedTier1.find(o => !o.isOutOfStock) || combinedTier1[0];
    }

    const firstSourceProd = defaultOpt
      ? getFullProduct(defaultOpt.source_product_id)
      : getFullProduct(group.sourceProducts[0]);
    if (!firstSourceProd) return;

    const sub = initSourceSpecificModalSelections(firstSourceProd, defaultOpt ? defaultOpt.mat : null);

    modalState = {
      group,
      displayName: group.displayName,
      combinedTier1,
      showTier1Grid,
      selectedTier1Key: defaultOpt ? defaultOpt.optionKey : null,
      activeSourceProdId: firstSourceProd.id,
      selectedTier2Id: sub.selectedTier2Id,
      selectedTier3Id: sub.selectedTier3Id,
      selectedTier4Id: sub.selectedTier4Id,
      selectedExtras: sub.selectedExtras,
      extrasQty: sub.extrasQty,
      dimLength: sub.dimLength,
      dimWidth: sub.dimWidth,
      qty: sub.qty,
      note: ''
    };

    renderConfigModal();
  }

  function closeConfigModal() {
    modalState = null;
    const portal = document.getElementById('pos-modal-portal');
    if (portal) portal.innerHTML = '';
  }

  function getModalActiveResolvedContext() {
    if (!modalState) return null;
    const activeProd = getFullProduct(modalState.activeSourceProdId);
    if (!activeProd) return null;

    const selectedTier1Opt = modalState.combinedTier1.find(o => o.optionKey === modalState.selectedTier1Key) || null;
    const selectedMat = selectedTier1Opt ? selectedTier1Opt.mat : null;

    const curSel = {
      tier1: selectedMat ? selectedMat.id : null,
      main: modalState.selectedTier2Id || null,
      extra_1: modalState.selectedTier3Id || null,
      extra_2: modalState.selectedTier4Id || null
    };

    const comp2 = activeProd.has_variation_2 ? getTierCompatibility(activeProd, 'main', curSel) : { isSkipped: true, allowedOptions: [] };
    const selectedV2 = (!comp2.isSkipped && modalState.selectedTier2Id)
      ? comp2.allowedOptions.find(o => String(o.id || o.name) === String(modalState.selectedTier2Id)) || null
      : null;

    const comp3 = activeProd.has_variation_3 ? getTierCompatibility(activeProd, 'extra_1', curSel) : { isSkipped: true, allowedOptions: [] };
    const selectedV3 = (!comp3.isSkipped && modalState.selectedTier3Id)
      ? comp3.allowedOptions.find(o => String(o.id || o.name) === String(modalState.selectedTier3Id)) || null
      : null;

    const comp4 = activeProd.has_variation_4 ? getTierCompatibility(activeProd, 'extra_2', curSel) : { isSkipped: true, allowedOptions: [] };
    const selectedV4 = (!comp4.isSkipped && modalState.selectedTier4Id)
      ? comp4.allowedOptions.find(o => String(o.id || o.name) === String(modalState.selectedTier4Id)) || null
      : null;

    const activeExtras = [];
    const extrasList = activeProd.has_extra_service ? getActiveTierOptions(activeProd, 'extra_3') : [];
    extrasList.forEach((ex, idx) => {
      const exId = ex.id || ex.name || `ex_${idx}`;
      const xt = String(ex.extra_type || '').toLowerCase();
      if (xt === 'qty') {
        const q = parseInt(modalState.extrasQty[exId], 10) || 0;
        if (q > 0) activeExtras.push({ id: exId, opt: ex, qty: q });
      } else if (xt === 'direct' || xt === 'langsung proses' || modalState.selectedExtras[exId]) {
        activeExtras.push({ id: exId, opt: ex, qty: 1 });
      }
    });

    const rules = resolveRulesForConfig(activeProd, selectedMat, selectedV2, selectedV3, selectedV4);
    const pricing = calculateConfigUnitPricing(activeProd, {
      selectedMat,
      selectedV2,
      selectedV3,
      selectedV4,
      activeExtras,
      dimLength: modalState.dimLength,
      dimWidth: modalState.dimWidth,
      qty: modalState.qty,
      rules
    });

    return {
      activeProd,
      selectedTier1Opt,
      selectedMat,
      comp2,
      selectedV2,
      comp3,
      selectedV3,
      comp4,
      selectedV4,
      extrasList,
      activeExtras,
      rules,
      pricing
    };
  }

  function refreshModalLiveSummaryOnly() {
    const ctx = getModalActiveResolvedContext();
    if (!ctx) return;

    const dimSumEl = document.getElementById('pos-cfg-dim-summary');
    if (dimSumEl) {
      if (hasCustomDimension(ctx.activeProd)) {
        dimSumEl.textContent = ctx.pricing.isDimValid
          ? ctx.pricing.dimSummaryText
          : 'Masukkan nilai Panjang dan Lebar (> 0).';
        dimSumEl.className = `text-[11px] font-medium ${ctx.pricing.isDimValid ? 'text-[var(--color-primary)]' : 'text-red-600'}`;
      }
    }

    const priceFooterEl = document.getElementById('pos-cfg-price-summary');
    if (priceFooterEl) {
      priceFooterEl.innerHTML = renderModalPriceSummaryInnerHtml(ctx);
    }

    const submitBtn = document.getElementById('btn-pos-cfg-add');
    if (submitBtn) {
      const stockZero = ctx.rules.max_stock !== null && ctx.rules.max_stock <= 0;
      const disabled = stockZero || (hasCustomDimension(ctx.activeProd) && !ctx.pricing.isDimValid);
      submitBtn.disabled = disabled;
      submitBtn.classList.toggle('opacity-50', disabled);
      submitBtn.classList.toggle('cursor-not-allowed', disabled);
    }
  }

  function renderModalPriceSummaryInnerHtml(ctx) {
    const p = ctx.pricing;
    const hasDisc = p.totalUnitDiscount > 0;
    const promoBadge = p.promoInfo && p.promoInfo.active
      ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">${escapeHtml(p.promoInfo.label)}</span>`
      : '';
    const wholesaleBadge = p.matchedWholesaleTier
      ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Grosir Aktif</span>`
      : '';

    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="space-y-0.5">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[11px] text-slate-500">Harga Satuan</span>
            ${wholesaleBadge}
            ${promoBadge}
          </div>
          <div class="flex items-baseline gap-1.5">
            <span class="font-mono text-sm font-bold text-[var(--color-primary)]">${formatIDR(p.finalUnitPrice)}</span>
            ${hasDisc ? `<span class="font-mono text-[11px] text-slate-400 line-through">${formatIDR(p.normalUnitPrice)}</span>` : ''}
          </div>
        </div>
        <div class="text-right space-y-0.5">
          <div class="text-[11px] text-slate-500">Subtotal (${modalState.qty} item)</div>
          <div class="font-mono text-base font-bold text-slate-900">${formatIDR(p.lineSubtotalNet)}</div>
        </div>
      </div>
    `;
  }

  function renderDimensionSectionHtml(prod) {
    if (!hasCustomDimension(prod)) return '';
    const unit = prod.dimension_unit || prod.custom_dimension_unit || 'meter';
    const dimLabel = prod.custom_dimension_label || 'Ukuran Cetak (P × L)';
    const suggs = Array.isArray(prod.custom_dimension_suggestions) ? prod.custom_dimension_suggestions : [];

    const chipsHtml = suggs.length > 0 ? `
      <div class="flex flex-wrap gap-1.5 pt-1">
        ${suggs.map(s => {
          let label = '';
          let pVal = '';
          let lVal = '';
          if (s && typeof s === 'object') {
            pVal = s.p || s.length || '';
            lVal = s.l || s.width || '';
            label = s.label || `${pVal} × ${lVal} ${unit}`;
          } else if (typeof s === 'string') {
            label = s;
            const parts = s.toLowerCase().replace(/,/g, '.').split(/[x×]/).map(v => parseFloat(v.trim()));
            if (parts[0] > 0 && parts[1] > 0) {
              pVal = parts[0];
              lVal = parts[1];
            }
          }
          if (!pVal || !lVal) return '';
          const active = String(modalState.dimLength) === String(pVal) && String(modalState.dimWidth) === String(lVal);
          return `
            <button
              type="button"
              class="pos-cfg-dim-chip px-2 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary)]'}"
              data-dim-p="${escapeHtml(pVal)}"
              data-dim-l="${escapeHtml(lVal)}"
            >
              ${escapeHtml(label)}
            </button>
          `;
        }).join('')}
      </div>
    ` : '';

    return `
      <div class="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-slate-800">${escapeHtml(dimLabel)}</span>
          <span class="text-[11px] font-medium text-slate-500 uppercase">Satuan: ${escapeHtml(unit)}</span>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-slate-600">Panjang (${escapeHtml(unit)})</label>
            <input
              type="number"
              id="pos-cfg-dim-p"
              min="0.01"
              step="any"
              value="${escapeHtml(modalState.dimLength)}"
              placeholder="P"
              class="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white font-mono text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
            />
          </div>
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-slate-600">Lebar (${escapeHtml(unit)})</label>
            <input
              type="number"
              id="pos-cfg-dim-l"
              min="0.01"
              step="any"
              value="${escapeHtml(modalState.dimWidth)}"
              placeholder="L"
              class="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white font-mono text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
            />
          </div>
        </div>
        ${chipsHtml}
        <p id="pos-cfg-dim-summary" class="text-[11px] font-medium text-[var(--color-primary)]"></p>
      </div>
    `;
  }

  function renderTierPillSectionHtml(title, tierKey, options, selectedId, optionClassName) {
    if (!Array.isArray(options) || options.length === 0) return '';
    return `
      <div class="space-y-1.5">
        <div class="text-xs font-semibold text-slate-800">${escapeHtml(title)}</div>
        <div class="flex flex-wrap gap-1.5">
          ${options.map((opt, idx) => {
            const optId = opt.id || opt.name || `${tierKey}_${idx}`;
            const isSelected = String(selectedId) === String(optId);
            const st = getOptionNumericStock(opt);
            const isOut = st !== null && st <= 0;
            const optPrice = parseFloat(opt.price) || 0;
            const priceLabel = optPrice > 0 ? `+${formatIDR(optPrice)}` : 'Gratis';
            return `
              <button
                type="button"
                data-opt-id="${escapeHtml(optId)}"
                ${isOut ? 'disabled' : ''}
                class="${optionClassName} px-2.5 py-1.5 rounded-md border text-xs transition flex items-center gap-1.5 cursor-pointer ${isSelected ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary)]'} ${isOut ? 'opacity-45 line-through cursor-not-allowed' : ''}"
              >
                <span>${escapeHtml(opt.name)}</span>
                <span class="font-mono text-[10px] ${isSelected ? 'text-[var(--color-primary)]' : 'text-slate-400'}">${priceLabel}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderExtrasSectionHtml(prod, extrasList) {
    if (!prod.has_extra_service || !Array.isArray(extrasList) || extrasList.length === 0) return '';
    const label = getVariationLabel(prod, 'extra_3', 'Layanan Tambahan');

    return `
      <div class="space-y-1.5">
        <div class="text-xs font-semibold text-slate-800">${escapeHtml(label)}</div>
        <div class="space-y-1.5">
          ${extrasList.map((ex, idx) => {
            const exId = ex.id || ex.name || `ex_${idx}`;
            const xt = String(ex.extra_type || '').toLowerCase();
            const isQty = xt === 'qty';
            const isDirect = xt === 'direct' || xt === 'langsung proses';
            const price = parseFloat(ex.price) || 0;

            if (isQty) {
              const q = parseInt(modalState.extrasQty[exId], 10) || 0;
              return `
                <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-slate-200 bg-white">
                  <div class="min-w-0">
                    <div class="text-xs font-medium text-slate-800 truncate">${escapeHtml(ex.name)}</div>
                    <div class="font-mono text-[11px] text-slate-500">+${formatIDR(price)} / pcs</div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" class="pos-cfg-extra-qty-btn w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer" data-extra-id="${escapeHtml(exId)}" data-delta="-1">−</button>
                    <span class="w-7 text-center font-mono text-xs font-semibold text-slate-900">${q}</span>
                    <button type="button" class="pos-cfg-extra-qty-btn w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer" data-extra-id="${escapeHtml(exId)}" data-delta="1">+</button>
                  </div>
                </div>
              `;
            }

            const checked = isDirect || Boolean(modalState.selectedExtras[exId]);
            return `
              <label class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border transition cursor-pointer ${checked ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'border-slate-200 bg-white hover:border-slate-300'}">
                <div class="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    class="pos-cfg-extra-chk rounded border-slate-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    data-extra-id="${escapeHtml(exId)}"
                    ${checked ? 'checked' : ''}
                    ${isDirect ? 'disabled' : ''}
                  />
                  <span class="text-xs font-medium ${checked ? 'text-[var(--color-primary)] font-semibold' : 'text-slate-800'} truncate">${escapeHtml(ex.name)}</span>
                  ${isDirect ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white text-slate-500 border border-slate-200">Otomatis</span>' : ''}
                </div>
                <span class="font-mono text-[11px] font-semibold ${checked ? 'text-[var(--color-primary)]' : 'text-slate-600'} shrink-0">+${formatIDR(price)}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderConfigModal() {
    let portal = document.getElementById('pos-modal-portal');
    if (!portal) {
      portal = document.createElement('div');
      portal.id = 'pos-modal-portal';
      document.body.appendChild(portal);
    }

    const ctx = getModalActiveResolvedContext();
    if (!modalState || !ctx) {
      portal.innerHTML = '';
      return;
    }

    const prod = ctx.activeProd;
    const rules = ctx.rules;

    // Limits text hint
    const hints = [];
    if (rules.min_order > 1) hints.push(`Min. ${rules.min_order} pcs`);
    if (rules.max_order !== Infinity) hints.push(`Maks. ${rules.max_order} pcs`);
    if (rules.order_multiple > 1) hints.push(`Kelipatan ${rules.order_multiple} pcs`);
    if (rules.max_stock !== null) hints.push(`Stok: ${rules.max_stock}`);
    else hints.push('Stok Unlimited');

    const wholesaleHint = rules.has_wholesale && rules.wholesale_tiers.length > 0
      ? rules.wholesale_tiers.map(t => {
          const valText = t.price !== undefined && t.price !== null && t.price !== ''
            ? formatIDR(parseFloat(t.price))
            : `Hemat ${formatIDR(parseFloat(t.discount) || 0)}`;
          return `${t.min_qty}${t.max_qty ? '–' + t.max_qty : '+'} pcs: ${valText}`;
        }).join(' · ')
      : '';

    // Variasi 1 Grid
    let tier1Html = '';
    if (modalState.showTier1Grid && modalState.combinedTier1.length > 0) {
      const t1Label = modalState.group.isGroupedCard
        ? 'Pilih Varian / Produk'
        : getVariationLabel(prod, 'tier1', 'Variasi 1');
      tier1Html = `
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-slate-800">${escapeHtml(t1Label)}</span>
            ${modalState.group.isGroupedCard ? `<span class="text-[10px] font-medium text-slate-500">Produk: ${escapeHtml(prod.name)}</span>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            ${modalState.combinedTier1.map(opt => {
              const isSelected = modalState.selectedTier1Key === opt.optionKey;
              return `
                <button
                  type="button"
                  data-tier1-key="${escapeHtml(opt.optionKey)}"
                  ${opt.isOutOfStock ? 'disabled' : ''}
                  class="pos-cfg-tier1-btn px-2.5 py-2 rounded-md border text-left transition flex items-center justify-between gap-2 cursor-pointer ${isSelected ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : 'border-slate-300 bg-white text-slate-800 hover:border-[var(--color-primary)]'} ${opt.isOutOfStock ? 'opacity-45 line-through cursor-not-allowed' : ''}"
                >
                  <div class="min-w-0">
                    <div class="text-xs font-semibold truncate">${escapeHtml(opt.label)}</div>
                    ${opt.sublabel ? `<div class="text-[10px] text-slate-500 truncate">${escapeHtml(opt.sublabel)}</div>` : ''}
                  </div>
                  <div class="text-right shrink-0">
                    <div class="font-mono text-[11px] font-bold">${formatIDR(opt.price)}</div>
                    ${opt.stock !== null ? `<div class="text-[10px] ${opt.stock <= 0 ? 'text-red-600' : 'text-slate-400'}">Stok ${opt.stock}</div>` : ''}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const tier2Html = !ctx.comp2.isSkipped
      ? renderTierPillSectionHtml(getVariationLabel(prod, 'main', 'Variasi 2'), 'main', ctx.comp2.allowedOptions, modalState.selectedTier2Id, 'pos-cfg-tier2-btn')
      : '';
    const tier3Html = !ctx.comp3.isSkipped
      ? renderTierPillSectionHtml(getVariationLabel(prod, 'extra_1', 'Variasi 3'), 'extra_1', ctx.comp3.allowedOptions, modalState.selectedTier3Id, 'pos-cfg-tier3-btn')
      : '';
    const tier4Html = !ctx.comp4.isSkipped
      ? renderTierPillSectionHtml(getVariationLabel(prod, 'extra_2', 'Variasi 4'), 'extra_2', ctx.comp4.allowedOptions, modalState.selectedTier4Id, 'pos-cfg-tier4-btn')
      : '';

    portal.innerHTML = `
      <div id="modal-pos-product-config" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4">
        <div class="bg-white rounded-lg border border-slate-200 shadow-xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden">
          <!-- Header -->
          <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-2.5 min-w-0">
              ${(prod.image_url || (Array.isArray(prod.images) && prod.images.find(Boolean))) ? `<img src="${escapeHtml(prod.image_url || prod.images.find(Boolean))}" alt="${escapeHtml(modalState.displayName)}" class="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0 bg-slate-100" onerror="this.onerror=null; const d=document.createElement('div'); d.className='w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0'; d.innerHTML='<i data-lucide=\\'package\\' class=\\'w-4 h-4\\'></i>'; this.replaceWith(d); if(window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();" />` : `<div class="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0"><i data-lucide="package" class="w-4 h-4"></i></div>`}
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-slate-900 truncate">${escapeHtml(modalState.displayName)}</h3>
                <p class="text-[11px] text-slate-500 truncate">${escapeHtml(prod.name)}</p>
              </div>
            </div>
            <button type="button" id="btn-pos-cfg-close" class="w-8 h-8 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 flex items-center justify-center cursor-pointer text-base font-semibold shrink-0" aria-label="Tutup">×</button>
          </div>

          <!-- Body -->
          <div class="p-4 overflow-y-auto space-y-3.5 flex-1">
            ${tier1Html}
            ${renderDimensionSectionHtml(prod)}
            ${tier2Html}
            ${tier3Html}
            ${tier4Html}
            ${renderExtrasSectionHtml(prod, ctx.extrasList)}

            ${wholesaleHint ? `
              <div class="px-2.5 py-2 rounded-md border border-amber-200 bg-amber-50/70 text-[11px] text-amber-800">
                <span class="font-semibold">Harga Grosir:</span> ${escapeHtml(wholesaleHint)}
              </div>
            ` : ''}

            <!-- Jumlah & Catatan -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1 border-t border-slate-100">
              <div class="sm:col-span-5 space-y-1">
                <label class="text-xs font-semibold text-slate-800">Jumlah Pesanan</label>
                <div class="flex items-center gap-1.5">
                  <button type="button" id="btn-pos-cfg-qty-minus" class="w-9 h-9 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer">−</button>
                  <input
                    type="number"
                    id="pos-cfg-qty-input"
                    min="${rules.min_order}"
                    step="${rules.order_multiple}"
                    value="${modalState.qty}"
                    class="w-full h-9 px-2 rounded-md border border-slate-300 bg-white text-center font-mono text-sm font-semibold text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                  />
                  <button type="button" id="btn-pos-cfg-qty-plus" class="w-9 h-9 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer">+</button>
                </div>
                <p id="pos-cfg-limits-hint" class="text-[10px] text-slate-500">${escapeHtml(hints.join(' • '))}</p>
              </div>
              <div class="sm:col-span-7 space-y-1">
                <label class="text-xs font-semibold text-slate-800">Catatan Item <span class="font-normal text-slate-400">(opsional)</span></label>
                <input
                  type="text"
                  id="pos-cfg-note-input"
                  maxlength="120"
                  value="${escapeHtml(modalState.note)}"
                  placeholder="Cth: file di WA a/n Budi"
                  class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                />
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-4 py-3 border-t border-slate-100 bg-slate-50/60 space-y-2.5 shrink-0">
            <div id="pos-cfg-price-summary">
              ${renderModalPriceSummaryInnerHtml(ctx)}
            </div>
            <div class="flex items-center gap-2">
              <button type="button" id="btn-pos-cfg-cancel" class="h-10 px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition">
                Batal
              </button>
              <button type="button" id="btn-pos-cfg-add" class="btn-primary-brand flex-1 h-10 rounded-md text-xs font-bold text-white shadow-none cursor-pointer transition">
                Tambah ke Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    bindConfigModalEvents();
    refreshModalLiveSummaryOnly();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function bindConfigModalEvents() {
    const modal = document.getElementById('modal-pos-product-config');
    if (!modal || !modalState) return;

    const closeBtn = modal.querySelector('#btn-pos-cfg-close');
    const cancelBtn = modal.querySelector('#btn-pos-cfg-cancel');
    if (closeBtn) closeBtn.addEventListener('click', closeConfigModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeConfigModal);

    modal.addEventListener('click', e => {
      if (e.target === modal) closeConfigModal();
    });

    // Variasi 1 click -> switch source_product_id cleanly when changed
    modal.querySelectorAll('.pos-cfg-tier1-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-tier1-key');
        const opt = modalState.combinedTier1.find(o => o.optionKey === key);
        if (!opt || opt.isOutOfStock) return;

        const prevSourceId = modalState.activeSourceProdId;
        modalState.selectedTier1Key = key;
        modalState.activeSourceProdId = opt.source_product_id;

        const fullProd = getFullProduct(opt.source_product_id);
        if (!fullProd) return;

        if (prevSourceId !== opt.source_product_id) {
          const fresh = initSourceSpecificModalSelections(fullProd, opt.mat);
          Object.assign(modalState, fresh);
        } else {
          const sel = findValidInitialSelections(fullProd, opt.mat);
          modalState.selectedTier2Id = sel.main;
          modalState.selectedTier3Id = sel.extra_1;
          modalState.selectedTier4Id = sel.extra_2;
          const rules = resolveRulesForConfig(fullProd, opt.mat, null, null, null);
          if (modalState.qty < rules.min_order) modalState.qty = rules.min_order;
          if (rules.max_stock !== null && modalState.qty > rules.max_stock && rules.max_stock > 0) {
            modalState.qty = rules.max_stock;
          }
          if (rules.max_order !== Infinity && modalState.qty > rules.max_order) {
            modalState.qty = rules.max_order;
          }
        }
        renderConfigModal();
      });
    });

    // Variasi 2 / 3 / 4
    modal.querySelectorAll('.pos-cfg-tier2-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.selectedTier2Id = btn.getAttribute('data-opt-id');
        const ctx = getModalActiveResolvedContext();
        if (ctx) {
          const curSel = {
            tier1: ctx.selectedMat ? ctx.selectedMat.id : null,
            main: modalState.selectedTier2Id,
            extra_1: modalState.selectedTier3Id,
            extra_2: modalState.selectedTier4Id
          };
          if (ctx.activeProd.has_variation_3) {
            const c3 = getTierCompatibility(ctx.activeProd, 'extra_1', curSel);
            if (!c3.isSkipped && !c3.allowedOptions.some(o => String(o.id || o.name) === String(modalState.selectedTier3Id))) {
              modalState.selectedTier3Id = c3.allowedOptions[0] ? (c3.allowedOptions[0].id || c3.allowedOptions[0].name) : null;
            }
          }
          if (ctx.activeProd.has_variation_4) {
            curSel.extra_1 = modalState.selectedTier3Id;
            const c4 = getTierCompatibility(ctx.activeProd, 'extra_2', curSel);
            if (!c4.isSkipped && !c4.allowedOptions.some(o => String(o.id || o.name) === String(modalState.selectedTier4Id))) {
              modalState.selectedTier4Id = c4.allowedOptions[0] ? (c4.allowedOptions[0].id || c4.allowedOptions[0].name) : null;
            }
          }
        }
        renderConfigModal();
      });
    });

    modal.querySelectorAll('.pos-cfg-tier3-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.selectedTier3Id = btn.getAttribute('data-opt-id');
        const ctx = getModalActiveResolvedContext();
        if (ctx && ctx.activeProd.has_variation_4) {
          const c4 = getTierCompatibility(ctx.activeProd, 'extra_2', {
            tier1: ctx.selectedMat ? ctx.selectedMat.id : null,
            main: modalState.selectedTier2Id,
            extra_1: modalState.selectedTier3Id,
            extra_2: modalState.selectedTier4Id
          });
          if (!c4.isSkipped && !c4.allowedOptions.some(o => String(o.id || o.name) === String(modalState.selectedTier4Id))) {
            modalState.selectedTier4Id = c4.allowedOptions[0] ? (c4.allowedOptions[0].id || c4.allowedOptions[0].name) : null;
          }
        }
        renderConfigModal();
      });
    });

    modal.querySelectorAll('.pos-cfg-tier4-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.selectedTier4Id = btn.getAttribute('data-opt-id');
        renderConfigModal();
      });
    });

    // Dimension P x L
    const dimP = modal.querySelector('#pos-cfg-dim-p');
    const dimL = modal.querySelector('#pos-cfg-dim-l');
    if (dimP) {
      dimP.addEventListener('input', e => {
        modalState.dimLength = e.target.value;
        refreshModalLiveSummaryOnly();
      });
    }
    if (dimL) {
      dimL.addEventListener('input', e => {
        modalState.dimWidth = e.target.value;
        refreshModalLiveSummaryOnly();
      });
    }
    modal.querySelectorAll('.pos-cfg-dim-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        modalState.dimLength = chip.getAttribute('data-dim-p') || '';
        modalState.dimWidth = chip.getAttribute('data-dim-l') || '';
        renderConfigModal();
      });
    });

    // Extras
    modal.querySelectorAll('.pos-cfg-extra-chk').forEach(chk => {
      chk.addEventListener('change', e => {
        const exId = chk.getAttribute('data-extra-id');
        modalState.selectedExtras[exId] = Boolean(e.target.checked);
        renderConfigModal();
      });
    });

    modal.querySelectorAll('.pos-cfg-extra-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.getAttribute('data-extra-id');
        const delta = parseInt(btn.getAttribute('data-delta'), 10) || 0;
        const cur = parseInt(modalState.extrasQty[exId], 10) || 0;
        modalState.extrasQty[exId] = Math.max(0, cur + delta);
        renderConfigModal();
      });
    });

    // Qty stepper & input
    const qtyInput = modal.querySelector('#pos-cfg-qty-input');
    const qtyMinus = modal.querySelector('#btn-pos-cfg-qty-minus');
    const qtyPlus = modal.querySelector('#btn-pos-cfg-qty-plus');

    if (qtyMinus) {
      qtyMinus.addEventListener('click', () => {
        const ctx = getModalActiveResolvedContext();
        const step = Math.max(1, ctx?.rules?.order_multiple || 1);
        const minQ = Math.max(1, ctx?.rules?.min_order || 1);
        modalState.qty = Math.max(minQ, modalState.qty - step);
        if (qtyInput) qtyInput.value = String(modalState.qty);
        refreshModalLiveSummaryOnly();
      });
    }

    if (qtyPlus) {
      qtyPlus.addEventListener('click', () => {
        const ctx = getModalActiveResolvedContext();
        const step = Math.max(1, ctx?.rules?.order_multiple || 1);
        const nextQ = modalState.qty + step;
        const check = validateQtyAgainstRules(nextQ, ctx.rules, true);
        if (!check.valid) {
          showToast(check.message, 'warning');
          return;
        }
        modalState.qty = nextQ;
        if (qtyInput) qtyInput.value = String(modalState.qty);
        refreshModalLiveSummaryOnly();
      });
    }

    if (qtyInput) {
      qtyInput.addEventListener('input', e => {
        const v = parseInt(e.target.value, 10);
        if (!isNaN(v) && v >= 1) {
          modalState.qty = v;
          refreshModalLiveSummaryOnly();
        }
      });
    }

    // Note
    const noteInput = modal.querySelector('#pos-cfg-note-input');
    if (noteInput) {
      noteInput.addEventListener('input', e => {
        modalState.note = e.target.value;
      });
    }

    // Submit -> Add to cart
    const addBtn = modal.querySelector('#btn-pos-cfg-add');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const ctx = getModalActiveResolvedContext();
        if (!ctx) return;
        const prod = ctx.activeProd;

        if (hasCustomDimension(prod) && !ctx.pricing.isDimValid) {
          showToast('Masukkan Panjang dan Lebar yang valid terlebih dahulu.', 'warning');
          return;
        }

        const rawQty = qtyInput ? parseInt(qtyInput.value, 10) : modalState.qty;
        const finalQty = isNaN(rawQty) ? modalState.qty : rawQty;
        const check = validateQtyAgainstRules(finalQty, ctx.rules, true);
        if (!check.valid) {
          showToast(check.message, 'warning');
          return;
        }

        const specParts = [];
        if (ctx.selectedMat) specParts.push(ctx.selectedMat.name.trim());
        else if (modalState.group.isGroupedCard) specParts.push(prod.name.trim());
        if (hasCustomDimension(prod)) {
          const unit = prod.dimension_unit || prod.custom_dimension_unit || 'm';
          specParts.push(`${formatNumClean(modalState.dimLength)}×${formatNumClean(modalState.dimWidth)} ${unit}`);
        }
        if (ctx.selectedV2) specParts.push(ctx.selectedV2.name.trim());
        if (ctx.selectedV3) specParts.push(ctx.selectedV3.name.trim());
        if (ctx.selectedV4) specParts.push(ctx.selectedV4.name.trim());
        if (ctx.activeExtras.length > 0) {
          specParts.push(ctx.activeExtras.map(ae => ae.qty > 1 ? `+${ae.opt.name.trim()} (×${ae.qty})` : `+${ae.opt.name.trim()}`).join(', '));
        }

        const ok = addOrMergeCartItem({
          source_product_id: prod.id,
          display_name: modalState.displayName,
          full_name: prod.name,
          image_url: prod.image_url || '',
          spec_summary: specParts.join(' • '),
          note: modalState.note,
          selections: {
            tier1Id: ctx.selectedMat ? ctx.selectedMat.id : null,
            tier2Id: ctx.selectedV2 ? (ctx.selectedV2.id || ctx.selectedV2.name) : null,
            tier3Id: ctx.selectedV3 ? (ctx.selectedV3.id || ctx.selectedV3.name) : null,
            tier4Id: ctx.selectedV4 ? (ctx.selectedV4.id || ctx.selectedV4.name) : null,
            extras: ctx.activeExtras.map(ae => ({ id: ae.id, qty: ae.qty })),
            dimLength: hasCustomDimension(prod) ? parseFloat(modalState.dimLength) : null,
            dimWidth: hasCustomDimension(prod) ? parseFloat(modalState.dimWidth) : null,
            dimUnit: hasCustomDimension(prod) ? (prod.dimension_unit || prod.custom_dimension_unit || 'meter') : null
          },
          qty: finalQty,
          rules: ctx.rules
        });

        if (ok) {
          closeConfigModal();
          render();
        }
      });
    }
  }

  // ============================================================================
  // RENDERING: CATEGORY FILTER, CARDS GRID, AND CART PANEL
  // ============================================================================

  function renderCategoryDropdownHtml(categories) {
    const options = [
      { value: 'all', label: 'Semua Kategori' },
      ...(Array.isArray(categories) ? categories.map(c => ({ value: String(c.id), label: String(c.name || 'Kategori') })) : [])
    ];
    const currentOpt = options.find(opt => opt.value === String(filterState.category_id)) || options[0];

    return `
      <div class="relative w-full pos-custom-select" data-filter-key="category_id">
        <button
          type="button"
          id="pos-filter-category-trigger"
          aria-haspopup="listbox"
          aria-expanded="false"
          class="pos-select-trigger w-full h-9 sm:h-10 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm font-normal text-slate-800 flex items-center justify-between gap-2 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition cursor-pointer select-none"
        >
          <span class="truncate text-left">${escapeHtml(currentOpt.label)}</span>
          <i class="bi bi-chevron-down pos-select-chevron text-xs text-slate-400 shrink-0 transition-transform duration-150"></i>
        </button>
        <div
          role="listbox"
          class="pos-select-popover hidden absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg p-1 z-50 max-h-60 overflow-y-auto"
        >
          ${options.map(opt => {
            const isSelected = String(opt.value) === String(currentOpt.value);
            return `
              <button
                type="button"
                role="option"
                aria-selected="${isSelected ? 'true' : 'false'}"
                data-value="${escapeHtml(opt.value)}"
                class="pos-select-option w-full px-2.5 py-1.5 rounded text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer ${isSelected ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'text-slate-700 hover:bg-slate-50'}"
              >
                <span class="truncate">${escapeHtml(opt.label)}</span>
                ${isSelected ? '<i class="bi bi-check2 text-sm text-[var(--color-primary)] shrink-0"></i>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderProductCardHtml(group) {
    const primary = group.primaryProduct;
    const posTitle = escapeHtml(group.displayName);
    const fullTitle = escapeHtml(group.isGroupedCard
      ? `${group.displayName} (${group.sourceProducts.length} produk digabung)`
      : (primary.name || group.displayName));
    const priceText = escapeHtml(getGroupPriceDisplay(group));
    const stockMeta = getGroupStockMeta(group);

    const anyVariants = group.isGroupedCard || group.sourceProducts.some(p => hasAnyVariationsOrExtras(getFullProduct(p)));
    const anyCustomDim = group.sourceProducts.some(p => hasCustomDimension(p));
    const allPosOnly = group.sourceProducts.every(p => p.status !== 'draft' && p.status !== 'paused' && p.is_active === false && p.pos_visible !== false);

    // Highlight active card if any item from this group is in posCart
    const sourceIds = new Set(group.sourceProducts.map(p => String(p.id)));
    const cartCountForCard = posCart
      .filter(ci => sourceIds.has(String(ci.source_product_id)))
      .reduce((acc, ci) => acc + ci.qty, 0);
    const isInCart = cartCountForCard > 0;

    const cardImgSrc = String(primary.image_url || (Array.isArray(primary.images) && primary.images.find(Boolean)) || '').trim();
    const thumbHtml = cardImgSrc
      ? `<img src="${escapeHtml(cardImgSrc)}" alt="${posTitle}" class="w-full h-full object-cover" onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\\'w-full h-full flex items-center justify-center bg-slate-100 text-slate-400\\'><i data-lucide=\\'package\\' class=\\'w-7 h-7\\'></i></div>'; if(window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();" />`
      : `<div class="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400"><i data-lucide="package" class="w-7 h-7"></i></div>`;

    let tagText = '';
    if (group.isGroupedCard) tagText = `${group.sourceProducts.length} Produk • Variasi`;
    else if (anyVariants) tagText = 'Variasi';

    return `
      <div
        class="pos-product-card rounded-lg border transition p-2.5 flex flex-col justify-between gap-2 cursor-pointer select-none ${isInCart ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'bg-white border-slate-200/90 hover:border-[var(--color-primary)]'} ${stockMeta.isOutOfStock ? 'opacity-75' : ''}"
        data-group-key="${escapeHtml(group.groupKey)}"
        data-product-id="${escapeHtml(primary.id)}"
        title="${fullTitle}"
      >
        <div class="space-y-2">
          <div class="aspect-[4/3] w-full rounded-md border border-slate-200/80 overflow-hidden bg-slate-100 relative">
            ${thumbHtml}
            ${allPosOnly ? `
              <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800/80 text-white">POS Only</span>
            ` : ''}
            ${isInCart ? `
              <span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[var(--color-primary)] text-white">×${cartCountForCard}</span>
            ` : ''}
            ${(tagText || anyCustomDim) ? `
              <div class="absolute bottom-1.5 right-1.5 flex items-center gap-1">
                ${anyCustomDim ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-white/95 text-slate-700 border border-slate-200">P × L</span>` : ''}
                ${tagText ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-white/95 text-[var(--color-primary)] border border-slate-200">${escapeHtml(tagText)}</span>` : ''}
              </div>
            ` : ''}
          </div>
          <h4 class="text-xs sm:text-[13px] font-medium text-slate-900 leading-snug line-clamp-2 min-h-[2.25rem]">
            ${posTitle}
          </h4>
        </div>

        <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5 flex-wrap">
          <span class="font-mono text-xs sm:text-[13px] font-bold text-[var(--color-primary)] truncate">
            ${priceText}
          </span>
          <span class="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium border ${stockMeta.badgeClass} font-mono shrink-0">
            ${escapeHtml(stockMeta.text)}
          </span>
        </div>
      </div>
    `;
  }

  function renderCatalogGridHtml(groups) {
    if (!Array.isArray(groups) || groups.length === 0) {
      const hasFilter = Boolean(filterState.search || (filterState.category_id && filterState.category_id !== 'all'));
      return `
        <div class="bg-white rounded-lg border-0 shadow-none p-8 sm:p-10 text-center space-y-3">
          <div class="w-11 h-11 rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)] mx-auto flex items-center justify-center">
            <i class="bi bi-box-seam text-xl"></i>
          </div>
          <div class="space-y-1">
            <h3 class="text-sm font-bold text-slate-900">${hasFilter ? 'Produk Tidak Ditemukan' : 'Belum Ada Produk Siap Jual'}</h3>
            <p class="text-xs text-slate-500 max-w-md mx-auto">
              ${hasFilter
                ? 'Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat produk.'
                : 'Tambahkan produk terlebih dahulu di menu Daftar Produk (produk berstatus Draf tidak tampil di kasir).'}
            </p>
          </div>
          ${hasFilter ? `
            <button type="button" id="btn-pos-reset-filter" class="px-4 h-9 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition">
              Reset Filter
            </button>
          ` : ''}
        </div>
      `;
    }

    return `
      <div id="pos-product-grid" class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5">
        ${groups.map(renderProductCardHtml).join('')}
      </div>
    `;
  }

  function getCartSummaryTotals() {
    let totalQty = 0;
    let subtotalNormal = 0;
    let totalDiscount = 0;
    let grandTotal = 0;

    posCart.forEach(item => {
      totalQty += item.qty;
      subtotalNormal += (item.line_subtotal_normal !== undefined ? item.line_subtotal_normal : item.subtotal);
      totalDiscount += (item.line_discount || 0);
      grandTotal += item.subtotal;
    });

    return {
      totalQty,
      subtotalNormal,
      totalDiscount,
      grandTotal
    };
  }

  function renderCartPanelHtml(options = {}) {
    const isMobileDrawer = Boolean(options && options.isMobileDrawer);
    const totals = getCartSummaryTotals();
    const isEmpty = posCart.length === 0;

    const itemsHtml = isEmpty
      ? `
        <div class="p-4">
          <div class="py-10 px-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 text-center space-y-1.5">
            <div class="w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-400 mx-auto flex items-center justify-center">
              <i class="bi bi-cart3 text-lg"></i>
            </div>
            <p class="text-xs font-semibold text-slate-700">Belum ada item di keranjang</p>
            <p class="text-[11px] text-slate-400">Pilih produk dari katalog untuk menambahkan pesanan.</p>
          </div>
        </div>
      `
      : `
        <div class="pos-cart-items-list divide-y divide-slate-100 ${isMobileDrawer ? 'max-h-[45dvh]' : 'max-h-[50dvh]'} overflow-y-auto px-4">
          ${posCart.map(item => `
            <div class="py-3 space-y-2 pos-cart-item" data-cart-id="${escapeHtml(item.cartId)}" data-source-product-id="${escapeHtml(item.source_product_id)}">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0 flex-1 space-y-0.5">
                  <div class="text-xs font-semibold text-slate-900 leading-snug truncate" title="${escapeHtml(item.display_name)}">${escapeHtml(item.display_name)}</div>
                  ${item.spec_summary ? `<div class="text-[11px] text-slate-500 leading-snug">${escapeHtml(item.spec_summary)}</div>` : ''}
                  ${item.note ? `<div class="text-[11px] text-amber-700 bg-amber-50/80 border border-amber-200/70 rounded px-1.5 py-0.5 inline-block">Catatan: ${escapeHtml(item.note)}</div>` : ''}
                </div>
                <button
                  type="button"
                  class="btn-pos-cart-remove w-7 h-7 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer shrink-0 transition"
                  data-cart-id="${escapeHtml(item.cartId)}"
                  aria-label="Hapus item"
                  title="Hapus item"
                >
                  <i class="bi bi-trash text-xs"></i>
                </button>
              </div>

              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1">
                  <button type="button" class="btn-pos-cart-qty w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer" data-cart-id="${escapeHtml(item.cartId)}" data-delta="-1">−</button>
                  <input
                    type="number"
                    class="inp-pos-cart-qty w-11 h-7 px-1 rounded border border-slate-300 bg-white text-center font-mono text-xs font-semibold text-slate-900 focus:border-[var(--color-primary)] outline-none"
                    data-cart-id="${escapeHtml(item.cartId)}"
                    value="${item.qty}"
                    min="1"
                  />
                  <button type="button" class="btn-pos-cart-qty w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer" data-cart-id="${escapeHtml(item.cartId)}" data-delta="1">+</button>
                </div>
                <div class="text-right">
                  <div class="font-mono text-xs font-bold text-slate-900">${formatIDR(item.subtotal)}</div>
                  <div class="font-mono text-[10px] text-slate-400">
                    ${formatIDR(item.unit_price)}/pcs
                    ${item.total_discount_per_unit > 0 ? `<span class="text-[var(--color-primary)] font-semibold"> • Hemat</span>` : ''}
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

    return `
      <div class="bg-white ${isMobileDrawer ? 'rounded-t-2xl rounded-b-none' : 'rounded-lg'} border-0 shadow-none overflow-hidden flex flex-col">
        <!-- Header Keranjang -->
        <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold text-slate-900">Keranjang</h3>
            <span class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">${totals.totalQty} item</span>
          </div>
          <div class="flex items-center gap-1.5">
            ${!isEmpty ? `
              <button type="button" ${isMobileDrawer ? '' : 'id="btn-pos-cart-clear"'} class="btn-pos-cart-clear text-[11px] font-semibold text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 cursor-pointer transition">
                Kosongkan
              </button>
            ` : ''}
            ${isMobileDrawer ? `
              <button type="button" id="btn-pos-mobile-cart-close" class="w-8 h-8 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 flex items-center justify-center cursor-pointer transition" aria-label="Tutup keranjang">
                <i class="bi bi-x-lg text-xs"></i>
              </button>
            ` : ''}
          </div>
        </div>

        ${itemsHtml}

        <!-- Ringkasan & Tombol Bayar -->
        <div class="p-4 border-t border-slate-100 space-y-3 bg-white">
          <div class="space-y-1.5 text-xs">
            <div class="flex items-center justify-between text-slate-500">
              <span>Subtotal</span>
              <span class="font-mono font-semibold text-slate-800">${formatIDR(totals.subtotalNormal)}</span>
            </div>
            ${totals.totalDiscount > 0 ? `
              <div class="flex items-center justify-between text-[var(--color-primary)]">
                <span>Diskon</span>
                <span class="font-mono font-semibold">−${formatIDR(totals.totalDiscount)}</span>
              </div>
            ` : ''}
            <div class="flex items-center justify-between pt-2 border-t border-slate-100">
              <span class="font-bold text-slate-900">Total</span>
              <span class="font-mono text-base font-bold text-slate-900">${formatIDR(totals.grandTotal)}</span>
            </div>
          </div>
          <button
            type="button"
            ${isMobileDrawer ? 'id="btn-pos-mobile-pay"' : 'id="btn-pos-pay"'}
            ${isEmpty ? 'disabled' : ''}
            class="btn-pos-pay btn-primary-brand w-full h-10 rounded-md text-xs font-bold text-white shadow-none transition ${isEmpty ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}"
          >
            Proses Pesanan
          </button>
        </div>
      </div>
    `;
  }

  function renderMobileStickyBarHtml() {
    if (posCart.length === 0) return '';
    const totals = getCartSummaryTotals();
    return `
      <div id="pos-mobile-sticky-bar" class="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 px-4 py-3 lg:hidden flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-[11px] font-medium text-slate-500">${totals.totalQty} Item</div>
          <div class="font-mono text-sm font-bold text-slate-900 truncate">${formatIDR(totals.grandTotal)}</div>
        </div>
        <button
          type="button"
          id="btn-pos-mobile-open-cart"
          class="btn-primary-brand h-10 px-4 rounded-md text-xs font-bold text-white shadow-none cursor-pointer shrink-0 flex items-center gap-1.5 transition"
        >
          <i class="bi bi-cart3 text-sm"></i>
          <span>Lihat Keranjang</span>
        </button>
      </div>
    `;
  }

  function renderMobileCartDrawerHtml() {
    if (!isMobileCartOpen || posCart.length === 0) {
      isMobileCartOpen = false;
      return '';
    }
    return `
      <div id="modal-pos-mobile-cart" class="fixed inset-0 z-40 lg:hidden bg-slate-900/50 backdrop-blur-[1px] flex items-end justify-center">
        <div class="w-full max-h-[88dvh] bg-white rounded-t-2xl rounded-b-none border-t border-slate-200 shadow-2xl overflow-hidden flex flex-col">
          ${renderCartPanelHtml({ isMobileDrawer: true })}
        </div>
      </div>
    `;
  }

  // ============================================================================
  // TAHAP C: MODAL PEMBAYARAN, PENGURANGAN STOK OTOMATIS & STRUK THERMAL
  // ============================================================================

  function flattenFinishingsObj(finObj) {
    if (Array.isArray(finObj)) return finObj.map(f => ({ ...f }));
    if (!finObj || typeof finObj !== 'object') return [];
    return [
      ...(Array.isArray(finObj.main) ? finObj.main : []),
      ...(Array.isArray(finObj.extra_1) ? finObj.extra_1 : []),
      ...(Array.isArray(finObj.extra_2) ? finObj.extra_2 : []),
      ...(Array.isArray(finObj.extra_3) ? finObj.extra_3 : [])
    ].map(f => ({ ...f }));
  }

  function deductStockAfterOrder(cartItems) {
    if (!Array.isArray(cartItems) || cartItems.length === 0) return;
    if (!window.DB || typeof DB.getProductById !== 'function' || typeof DB.updateProduct !== 'function') return;

    const usageByProduct = new Map();
    cartItems.forEach(item => {
      const pid = String(item.source_product_id || item.product_id || '');
      if (!pid) return;
      if (!usageByProduct.has(pid)) {
        usageByProduct.set(pid, { singleQty: 0, tier1Map: {} });
      }
      const bucket = usageByProduct.get(pid);
      const qty = Math.max(0, parseInt(item.qty, 10) || 0);
      const t1Id = item.selections && item.selections.tier1Id ? String(item.selections.tier1Id) : null;
      if (t1Id) {
        bucket.tier1Map[t1Id] = (bucket.tier1Map[t1Id] || 0) + qty;
      } else {
        bucket.singleQty += qty;
      }
    });

    usageByProduct.forEach((usage, pid) => {
      const fullProd = DB.getProductById(pid);
      if (!fullProd) return;

      const materials = Array.isArray(fullProd.materials) ? fullProd.materials.map(m => ({ ...m })) : [];
      const flatFinishings = flattenFinishingsObj(fullProd.finishings);
      let changed = false;

      if ((fullProd.has_variants || materials.length > 0) && materials.length > 0) {
        Object.keys(usage.tier1Map).forEach(matId => {
          const deductQty = usage.tier1Map[matId] || 0;
          if (deductQty <= 0) return;
          const mat = materials.find(m => String(m.id) === String(matId));
          if (!mat) return;
          if (isOptionUnlimitedStock(mat)) return;
          if (mat.stock === null || mat.stock === undefined || mat.stock === '') return;
          const cur = parseInt(mat.stock, 10);
          if (!isNaN(cur)) {
            mat.stock = Math.max(0, cur - deductQty);
            changed = true;
          }
        });

        if (changed) {
          const allUnlim = materials.every(m => isOptionUnlimitedStock(m));
          const sumNum = materials
            .filter(m => !isOptionUnlimitedStock(m) && m.stock !== null && m.stock !== undefined && m.stock !== '')
            .map(m => parseInt(m.stock, 10))
            .filter(n => !isNaN(n))
            .reduce((acc, n) => acc + Math.max(0, n), 0);

          DB.updateProduct(
            pid,
            {
              ...fullProd,
              is_unlimited_stock: allUnlim,
              stock: allUnlim ? null : sumNum
            },
            materials,
            flatFinishings
          );
        }
      } else if (usage.singleQty > 0) {
        const isUnlim = Boolean(
          fullProd.is_unlimited_stock ||
          fullProd.stock === null ||
          String(fullProd.stock || '').trim().toLowerCase() === 'unlimited'
        );
        if (!isUnlim && fullProd.stock !== undefined && fullProd.stock !== '') {
          const cur = parseInt(fullProd.stock, 10);
          if (!isNaN(cur)) {
            const nextStock = Math.max(0, cur - usage.singleQty);
            DB.updateProduct(
              pid,
              {
                ...fullProd,
                is_unlimited_stock: false,
                stock: nextStock
              },
              materials,
              flatFinishings
            );
          }
        }
      }
    });
  }

  function getPaymentCalculation(totals, payState) {
    const grandTotal = Math.max(0, Math.round(totals.grandTotal || 0));
    const isDpMode = payState && payState.payment_status_mode === 'partial';

    let amountDueNow = grandTotal;
    let amountPaid = grandTotal;
    let balanceDue = 0;
    let paymentStatus = 'paid';
    let orderStatus = 'Selesai';
    let dpValidationMsg = '';
    let isDpValid = true;

    if (isDpMode) {
      const rawDp = String(payState.dp_amount || '').replace(/[^\d]/g, '');
      const dpVal = rawDp ? parseInt(rawDp, 10) : 0;
      if (grandTotal <= 0) {
        isDpValid = false;
        dpValidationMsg = 'Total tagihan Rp0 tidak dapat memakai DP.';
      } else if (dpVal <= 0) {
        isDpValid = false;
        dpValidationMsg = 'Masukkan nominal DP lebih besar dari Rp0.';
      } else if (dpVal >= grandTotal) {
        isDpValid = false;
        dpValidationMsg = 'Nominal DP harus lebih kecil dari Total (pilih Lunas jika bayar penuh).';
      }
      amountDueNow = dpVal;
      amountPaid = dpVal;
      balanceDue = Math.max(0, grandTotal - dpVal);
      paymentStatus = 'partial';
      orderStatus = 'Proses';
    }

    const method = (payState && payState.payment_method) || 'Tunai';
    const isCash = method === 'Tunai';
    const rawCash = String((payState && payState.cash_received) || '').replace(/[^\d]/g, '');
    const cashReceived = rawCash ? parseInt(rawCash, 10) : 0;

    let isCashValid = true;
    let cashValidationMsg = '';
    let changeAmount = 0;

    if (isCash) {
      if (cashReceived < amountDueNow) {
        isCashValid = false;
        cashValidationMsg = `Uang diterima kurang ${formatIDR(amountDueNow - cashReceived)}.`;
      } else {
        changeAmount = Math.max(0, cashReceived - amountDueNow);
      }
    }

    const canSubmit = Boolean(
      payState &&
      !payState.isSubmitting &&
      posCart.length > 0 &&
      isDpValid &&
      isCashValid
    );

    return {
      grandTotal,
      isDpMode,
      isDpValid,
      dpValidationMsg,
      amountDueNow,
      amountPaid,
      balanceDue,
      paymentStatus,
      orderStatus,
      method,
      isCash,
      cashReceived: isCash ? cashReceived : amountDueNow,
      isCashValid,
      cashValidationMsg,
      changeAmount,
      canSubmit
    };
  }

  function openPaymentModal() {
    if (posCart.length === 0) {
      showToast('Keranjang masih kosong.', 'warning');
      return;
    }
    const totals = getCartSummaryTotals();
    paymentModalState = {
      customer_name: 'Pelanggan Umum',
      customer_whatsapp: '',
      payment_status_mode: 'paid',
      dp_amount: '',
      payment_method: 'Tunai',
      cash_received: String(Math.max(0, Math.round(totals.grandTotal || 0))),
      transaction_note: '',
      isSubmitting: false
    };
    renderPaymentModal();
  }

  function closePaymentModal() {
    paymentModalState = null;
    const portal = document.getElementById('pos-modal-portal');
    if (portal && !modalState) {
      portal.innerHTML = '';
    }
  }

  function refreshPaymentModalLiveSummary() {
    if (!paymentModalState) return;
    const totals = getCartSummaryTotals();
    const calc = getPaymentCalculation(totals, paymentModalState);

    const dpSummaryEl = document.getElementById('pos-pay-dp-summary');
    if (dpSummaryEl) {
      dpSummaryEl.innerHTML = calc.dpValidationMsg
        ? `<span class="text-red-600 font-medium">${escapeHtml(calc.dpValidationMsg)}</span>`
        : `<span class="text-slate-600">Sisa Tagihan: <strong class="font-mono text-slate-900">${formatIDR(calc.balanceDue)}</strong></span>`;
    }

    const cashSummaryEl = document.getElementById('pos-pay-cash-summary');
    if (cashSummaryEl) {
      cashSummaryEl.innerHTML = calc.cashValidationMsg
        ? `<span class="text-red-600 font-medium">${escapeHtml(calc.cashValidationMsg)}</span>`
        : `<span class="text-slate-600">Kembalian: <strong class="font-mono text-[var(--color-primary)] text-sm">${formatIDR(calc.changeAmount)}</strong></span>`;
    }

    const confirmBtn = document.getElementById('btn-pos-pay-confirm');
    if (confirmBtn) {
      confirmBtn.disabled = !calc.canSubmit;
      confirmBtn.classList.toggle('opacity-50', !calc.canSubmit);
      confirmBtn.classList.toggle('cursor-not-allowed', !calc.canSubmit);
      confirmBtn.classList.toggle('cursor-pointer', calc.canSubmit);
    }
  }

  function renderPaymentModal() {
    let portal = document.getElementById('pos-modal-portal');
    if (!portal) {
      portal = document.createElement('div');
      portal.id = 'pos-modal-portal';
      document.body.appendChild(portal);
    }
    if (!paymentModalState) {
      portal.innerHTML = '';
      return;
    }

    const totals = getCartSummaryTotals();
    const calc = getPaymentCalculation(totals, paymentModalState);
    const methods = ['Tunai', 'QRIS', 'Transfer'];

    portal.innerHTML = `
      <div id="modal-pos-payment" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4">
        <div class="bg-white rounded-lg border border-slate-200 shadow-xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden">
          <!-- Header -->
          <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <h3 class="text-sm font-bold text-slate-900">Pembayaran Kasir POS</h3>
              <p class="text-[11px] text-slate-500">${totals.totalQty} item siap diproses</p>
            </div>
            <button type="button" id="btn-pos-pay-close" class="w-8 h-8 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 flex items-center justify-center cursor-pointer text-base font-semibold shrink-0" aria-label="Tutup">×</button>
          </div>

          <!-- Body -->
          <div class="p-4 overflow-y-auto space-y-3.5 flex-1">
            <!-- Ringkasan Tagihan -->
            <div class="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5 text-xs">
              <div class="flex items-center justify-between text-slate-500">
                <span>Subtotal</span>
                <span class="font-mono font-semibold text-slate-800">${formatIDR(totals.subtotalNormal)}</span>
              </div>
              ${totals.totalDiscount > 0 ? `
                <div class="flex items-center justify-between text-[var(--color-primary)]">
                  <span>Diskon</span>
                  <span class="font-mono font-semibold">−${formatIDR(totals.totalDiscount)}</span>
                </div>
              ` : ''}
              <div class="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
                <span class="font-bold text-slate-900">Total Tagihan</span>
                <span class="font-mono text-base font-bold text-[var(--color-primary)]">${formatIDR(totals.grandTotal)}</span>
              </div>
            </div>

            <!-- Data Pelanggan -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-800">Nama Pelanggan</label>
                <input
                  type="text"
                  id="pos-pay-cust-name"
                  value="${escapeHtml(paymentModalState.customer_name)}"
                  placeholder="Pelanggan Umum"
                  class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-800">No. WhatsApp <span class="font-normal text-slate-400">${calc.isDpMode ? '(disarankan)' : '(opsional)'}</span></label>
                <input
                  type="text"
                  id="pos-pay-cust-wa"
                  value="${escapeHtml(paymentModalState.customer_whatsapp)}"
                  placeholder="0812xxxxxxxx"
                  class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm font-mono text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                />
              </div>
            </div>

            <!-- Status Pembayaran -->
            <div class="space-y-2">
              <label class="text-xs font-semibold text-slate-800">Status Pembayaran</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-pay-status="paid"
                  class="pos-pay-status-btn h-9 px-3 rounded-md border text-xs font-semibold transition cursor-pointer ${!calc.isDpMode ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary)]'}"
                >
                  Lunas
                </button>
                <button
                  type="button"
                  data-pay-status="partial"
                  class="pos-pay-status-btn h-9 px-3 rounded-md border text-xs font-semibold transition cursor-pointer ${calc.isDpMode ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary)]'}"
                >
                  DP / Uang Muka
                </button>
              </div>

              ${calc.isDpMode ? `
                <div class="rounded-md border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <label class="text-[11px] font-semibold text-slate-700">Nominal DP Dibayar</label>
                    <span class="text-[11px] text-slate-500">Maks. &lt; ${formatIDR(totals.grandTotal)}</span>
                  </div>
                  <input
                    type="number"
                    id="pos-pay-dp-input"
                    min="1"
                    max="${Math.max(1, totals.grandTotal - 1)}"
                    value="${escapeHtml(paymentModalState.dp_amount)}"
                    placeholder="Masukkan nominal DP"
                    class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-sm font-semibold text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                  />
                  <div id="pos-pay-dp-summary" class="text-[11px]"></div>
                </div>
              ` : ''}
            </div>

            <!-- Metode Pembayaran -->
            <div class="space-y-2">
              <label class="text-xs font-semibold text-slate-800">Metode Pembayaran</label>
              <div class="grid grid-cols-3 gap-2">
                ${methods.map(m => {
                  const active = paymentModalState.payment_method === m;
                  return `
                    <button
                      type="button"
                      data-pay-method="${escapeHtml(m)}"
                      class="pos-pay-method-btn h-9 px-2 rounded-md border text-xs font-semibold transition cursor-pointer ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]' : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary)]'}"
                    >
                      ${escapeHtml(m)}
                    </button>
                  `;
                }).join('')}
              </div>

              ${calc.isCash ? `
                <div class="rounded-md border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <label class="text-[11px] font-semibold text-slate-700">Uang Diterima (Tunai)</label>
                    <span class="font-mono text-[11px] text-slate-500">Tagihan: ${formatIDR(calc.amountDueNow)}</span>
                  </div>
                  <input
                    type="number"
                    id="pos-pay-cash-input"
                    min="0"
                    value="${escapeHtml(paymentModalState.cash_received)}"
                    placeholder="0"
                    class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-sm font-bold text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
                  />
                  <div class="flex flex-wrap gap-1.5">
                    <button type="button" class="pos-pay-quick-cash px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:border-[var(--color-primary)] text-[11px] font-semibold text-slate-700 cursor-pointer transition" data-cash-amount="${calc.amountDueNow}">Uang Pas</button>
                    <button type="button" class="pos-pay-quick-cash px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:border-[var(--color-primary)] text-[11px] font-mono font-semibold text-slate-700 cursor-pointer transition" data-cash-amount="20000">Rp20.000</button>
                    <button type="button" class="pos-pay-quick-cash px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:border-[var(--color-primary)] text-[11px] font-mono font-semibold text-slate-700 cursor-pointer transition" data-cash-amount="50000">Rp50.000</button>
                    <button type="button" class="pos-pay-quick-cash px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:border-[var(--color-primary)] text-[11px] font-mono font-semibold text-slate-700 cursor-pointer transition" data-cash-amount="100000">Rp100.000</button>
                  </div>
                  <div id="pos-pay-cash-summary" class="text-[11px] pt-0.5"></div>
                </div>
              ` : ''}
            </div>

            <!-- Catatan Transaksi -->
            <div class="space-y-1">
              <label class="text-xs font-semibold text-slate-800">Catatan Transaksi <span class="font-normal text-slate-400">(opsional)</span></label>
              <input
                type="text"
                id="pos-pay-note"
                maxlength="160"
                value="${escapeHtml(paymentModalState.transaction_note)}"
                placeholder="Cth: diambil sore jam 16.00"
                class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none"
              />
            </div>
          </div>

          <!-- Footer -->
          <div class="px-4 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center gap-2 shrink-0">
            <button type="button" id="btn-pos-pay-cancel" class="h-10 px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition">
              Batal
            </button>
            <button
              type="button"
              id="btn-pos-pay-confirm"
              ${calc.canSubmit ? '' : 'disabled'}
              class="btn-primary-brand flex-1 h-10 rounded-md text-xs font-bold text-white shadow-none transition ${calc.canSubmit ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}"
            >
              Simpan & Cetak Struk
            </button>
          </div>
        </div>
      </div>
    `;

    bindPaymentModalEvents();
    refreshPaymentModalLiveSummary();
  }

  function bindPaymentModalEvents() {
    const modal = document.getElementById('modal-pos-payment');
    if (!modal || !paymentModalState) return;

    const closeBtn = modal.querySelector('#btn-pos-pay-close');
    const cancelBtn = modal.querySelector('#btn-pos-pay-cancel');
    if (closeBtn) closeBtn.addEventListener('click', closePaymentModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closePaymentModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closePaymentModal();
    });

    const custNameInp = modal.querySelector('#pos-pay-cust-name');
    if (custNameInp) {
      custNameInp.addEventListener('input', e => {
        paymentModalState.customer_name = e.target.value;
      });
    }

    const custWaInp = modal.querySelector('#pos-pay-cust-wa');
    if (custWaInp) {
      custWaInp.addEventListener('input', e => {
        paymentModalState.customer_whatsapp = e.target.value;
      });
    }

    const noteInp = modal.querySelector('#pos-pay-note');
    if (noteInp) {
      noteInp.addEventListener('input', e => {
        paymentModalState.transaction_note = e.target.value;
      });
    }

    modal.querySelectorAll('.pos-pay-status-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMode = btn.getAttribute('data-pay-status') || 'paid';
        if (paymentModalState.payment_status_mode === nextMode) return;
        paymentModalState.payment_status_mode = nextMode;
        const totals = getCartSummaryTotals();
        if (nextMode === 'paid') {
          paymentModalState.cash_received = String(Math.max(0, Math.round(totals.grandTotal || 0)));
        } else {
          const dpNum = parseInt(String(paymentModalState.dp_amount || '').replace(/[^\d]/g, ''), 10) || 0;
          paymentModalState.cash_received = dpNum > 0 ? String(dpNum) : '';
        }
        renderPaymentModal();
      });
    });

    const dpInp = modal.querySelector('#pos-pay-dp-input');
    if (dpInp) {
      dpInp.addEventListener('input', e => {
        paymentModalState.dp_amount = e.target.value;
        refreshPaymentModalLiveSummary();
      });
    }

    modal.querySelectorAll('.pos-pay-method-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMethod = btn.getAttribute('data-pay-method') || 'Tunai';
        if (paymentModalState.payment_method === nextMethod) return;
        paymentModalState.payment_method = nextMethod;
        if (nextMethod === 'Tunai') {
          const totals = getCartSummaryTotals();
          const calc = getPaymentCalculation(totals, paymentModalState);
          if (!paymentModalState.cash_received) {
            paymentModalState.cash_received = String(calc.amountDueNow);
          }
        }
        renderPaymentModal();
      });
    });

    const cashInp = modal.querySelector('#pos-pay-cash-input');
    if (cashInp) {
      cashInp.addEventListener('input', e => {
        paymentModalState.cash_received = e.target.value;
        refreshPaymentModalLiveSummary();
      });
    }

    modal.querySelectorAll('.pos-pay-quick-cash').forEach(btn => {
      btn.addEventListener('click', () => {
        const amt = btn.getAttribute('data-cash-amount') || '0';
        paymentModalState.cash_received = String(amt);
        if (cashInp) cashInp.value = String(amt);
        refreshPaymentModalLiveSummary();
      });
    });

    const confirmBtn = modal.querySelector('#btn-pos-pay-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', handleConfirmPayment);
    }
  }

  function handleConfirmPayment() {
    if (!paymentModalState || posCart.length === 0) return;

    const totals = getCartSummaryTotals();
    const calc = getPaymentCalculation(totals, paymentModalState);
    if (!calc.canSubmit) {
      showToast(calc.dpValidationMsg || calc.cashValidationMsg || 'Periksa kembali nominal pembayaran.', 'warning');
      return null;
    }

    paymentModalState.isSubmitting = true;

    const nowDate = new Date();
    const invoiceSettings = (window.DB && typeof DB.getInvoiceSettings === 'function')
      ? DB.getInvoiceSettings()
      : null;
    const counterPolicy = invoiceSettings ? invoiceSettings.counter_reset : 'monthly';
    const nextCounter = (window.DB && typeof DB.getNextOrderCounter === 'function')
      ? DB.getNextOrderCounter('POS', counterPolicy)
      : 1;

    const invoiceNumber = (window.InvoiceGenerator && typeof InvoiceGenerator.formatInvoiceNumber === 'function')
      ? InvoiceGenerator.formatInvoiceNumber({
          channel: 'B_POS',
          source: 'POS',
          labelCode: 'POS',
          counter: nextCounter,
          date: nowDate,
          settings: invoiceSettings
        })
      : `POS-${String(nextCounter).padStart(5, '0')}`;

    const orderItems = posCart.map(item => ({
      product_id: item.source_product_id,
      source_product_id: item.source_product_id,
      display_name: item.display_name,
      name: item.display_name,
      full_name: item.full_name || item.display_name,
      spec_summary: item.spec_summary || '',
      specsText: [item.spec_summary, item.note ? `Catatan: ${item.note}` : ''].filter(Boolean).join(' | '),
      selections: item.selections || {},
      note: item.note || '',
      qty: item.qty,
      unit_price: item.unit_price,
      unitPrice: item.unit_price,
      normal_unit_price: item.normal_unit_price || item.unit_price,
      discount_per_unit: item.total_discount_per_unit || 0,
      subtotal: item.subtotal
    }));

    const cartSnapshotForStock = posCart.map(item => ({
      source_product_id: item.source_product_id,
      product_id: item.product_id,
      qty: item.qty,
      selections: item.selections ? { ...item.selections } : {}
    }));

    const orderPayload = {
      invoice_id: invoiceNumber,
      invoice_number: invoiceNumber,
      order_number: invoiceNumber,
      channel: 'B_POS',
      source: 'Kasir POS',
      status: calc.orderStatus,
      payment_status: calc.paymentStatus,
      payment_method: calc.method,
      customer_name: String(paymentModalState.customer_name || '').trim() || 'Pelanggan Umum',
      customer_phone: String(paymentModalState.customer_whatsapp || '').trim() || '-',
      items: orderItems,
      subtotal: totals.subtotalNormal,
      discount: totals.totalDiscount,
      voucher_code: totals.totalDiscount > 0 ? 'Grosir/Promo' : null,
      total: totals.grandTotal,
      amount_paid: calc.amountPaid,
      balance_due: calc.balanceDue,
      cash: calc.cashReceived,
      change: calc.changeAmount,
      note: String(paymentModalState.transaction_note || '').trim(),
      created_at: nowDate.toISOString()
    };

    let savedOrder = orderPayload;
    if (window.DB && typeof DB.saveOrder === 'function') {
      savedOrder = DB.saveOrder(orderPayload);
    }

    // Kurangi stok otomatis (aman untuk Unlimited)
    deductStockAfterOrder(cartSnapshotForStock);

    // Catat CRM jika tersedia
    if (typeof window.CustomerManager !== 'undefined' && typeof CustomerManager.recordCustomerOrder === 'function') {
      try {
        CustomerManager.recordCustomerOrder(savedOrder);
      } catch (_) { }
    }

    // Kosongkan keranjang, tutup modal pembayaran & drawer mobile, refresh katalog & stok terbaru
    posCart = [];
    isMobileCartOpen = false;
    closePaymentModal();
    render();

    showToast(`Transaksi ${savedOrder.invoice_number || invoiceNumber} berhasil disimpan.`, 'success');

    // Buka pratinjau struk thermal
    if (window.AdminApp && typeof AdminApp.printOrderReceipt === 'function' && savedOrder && savedOrder.id) {
      AdminApp.printOrderReceipt(savedOrder.id);
    }

    return savedOrder;
  }

  // ============================================================================
  // POPOVERS, GLOBAL LISTENERS & MAIN RENDER
  // ============================================================================

  function closeAllSelectPopovers() {
    document.querySelectorAll('.pos-select-popover').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.pos-select-chevron').forEach(c => c.classList.remove('rotate-180'));
    document.querySelectorAll('.pos-select-trigger').forEach(t => t.setAttribute('aria-expanded', 'false'));
  }

  function bindGlobalListeners() {
    if (hasBoundGlobalListeners) return;
    hasBoundGlobalListeners = true;

    document.addEventListener('click', e => {
      if (!e.target || typeof e.target.closest !== 'function') return;
      if (!e.target.closest('.pos-custom-select')) {
        closeAllSelectPopovers();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeAllSelectPopovers();
        if (modalState) closeConfigModal();
        if (paymentModalState) closePaymentModal();
        if (isMobileCartOpen) {
          isMobileCartOpen = false;
          render();
        }
      }
    });
  }

  function bindEvents(container, groups) {
    if (!container) return;

    const searchInp = container.querySelector('#pos-search-input');
    if (searchInp) {
      searchInp.addEventListener('input', e => {
        filterState.search = e.target.value;
        render(container);
      });
    }

    const clearBtn = container.querySelector('#btn-pos-clear-search');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        filterState.search = '';
        render(container);
      });
    }

    const resetFilterBtn = container.querySelector('#btn-pos-reset-filter');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        filterState.search = '';
        filterState.category_id = 'all';
        render(container);
      });
    }

    // Category custom select
    const catSelect = container.querySelector('.pos-custom-select');
    if (catSelect) {
      const trig = catSelect.querySelector('.pos-select-trigger');
      const pop = catSelect.querySelector('.pos-select-popover');
      const chev = catSelect.querySelector('.pos-select-chevron');
      if (trig && pop) {
        trig.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const wasHidden = pop.classList.contains('hidden');
          closeAllSelectPopovers();
          if (wasHidden) {
            pop.classList.remove('hidden');
            trig.setAttribute('aria-expanded', 'true');
            if (chev) chev.classList.add('rotate-180');
          }
        });
      }
      catSelect.querySelectorAll('.pos-select-option').forEach(optBtn => {
        optBtn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          filterState.category_id = optBtn.getAttribute('data-value') || 'all';
          closeAllSelectPopovers();
          render(container);
        });
      });
    }

    // Product card click: simple toggle/increment OR open PDP modal
    container.querySelectorAll('.pos-product-card').forEach(card => {
      card.addEventListener('click', () => {
        const gKey = card.getAttribute('data-group-key');
        const group = (groups || []).find(g => g.groupKey === gKey);
        if (!group) return;

        if (isSimplePosProduct(group)) {
          handleSimpleProductClick(group.sourceProducts[0]);
        } else {
          openProductConfigModal(group);
        }
      });
    });

    // Cart controls (shared across desktop sidebar and mobile drawer)
    container.querySelectorAll('.btn-pos-cart-clear').forEach(btn => {
      btn.addEventListener('click', () => {
        isMobileCartOpen = false;
        clearCart();
      });
    });

    container.querySelectorAll('.btn-pos-cart-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        removeCartItem(btn.getAttribute('data-cart-id'));
      });
    });

    container.querySelectorAll('.btn-pos-cart-qty').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cart-id');
        const delta = parseInt(btn.getAttribute('data-delta'), 10) || 0;
        updateCartItemQty(cid, delta, false);
      });
    });

    container.querySelectorAll('.inp-pos-cart-qty').forEach(inp => {
      inp.addEventListener('change', e => {
        const cid = inp.getAttribute('data-cart-id');
        updateCartItemQty(cid, e.target.value, true);
      });
    });

    container.querySelectorAll('.btn-pos-pay').forEach(btn => {
      btn.addEventListener('click', () => {
        if (posCart.length === 0) return;
        if (isMobileCartOpen) {
          isMobileCartOpen = false;
          render(container);
        }
        openPaymentModal();
      });
    });

    // Mobile Sticky Bottom Bar & Drawer Controls
    const openMobileCartBtn = container.querySelector('#btn-pos-mobile-open-cart');
    if (openMobileCartBtn) {
      openMobileCartBtn.addEventListener('click', () => {
        if (posCart.length === 0) return;
        isMobileCartOpen = true;
        render(container);
      });
    }

    const mobileCartModal = container.querySelector('#modal-pos-mobile-cart');
    if (mobileCartModal) {
      mobileCartModal.addEventListener('click', e => {
        if (e.target === mobileCartModal) {
          isMobileCartOpen = false;
          render(container);
        }
      });
    }

    const closeMobileCartBtn = container.querySelector('#btn-pos-mobile-cart-close');
    if (closeMobileCartBtn) {
      closeMobileCartBtn.addEventListener('click', () => {
        isMobileCartOpen = false;
        render(container);
      });
    }
  }

  function render(containerArg = null) {
    const container = containerArg || document.getElementById('pos-cashier-container');
    if (!container) return;

    bindGlobalListeners();

    activePosSettings = (window.DB && typeof DB.getPosSettings === 'function')
      ? DB.getPosSettings()
      : { catalog_mode: 'synced', grouping_mode: 'by_pos_name', simple_click_mode: 'toggle' };

    const activeEl = document.activeElement;
    const isSearchFocused = activeEl && activeEl.id === 'pos-search-input';
    const cursorStart = isSearchFocused ? activeEl.selectionStart : null;
    const cursorEnd = isSearchFocused ? activeEl.selectionEnd : null;

    const categories = (window.DB && typeof DB.getCategories === 'function') ? DB.getCategories() : [];
    const sellable = getFilteredSellableProducts();
    const groups = groupCatalogProducts(sellable, activePosSettings);

    container.innerHTML = `
      <div
        id="pos-cashier-root"
        class="w-full max-w-none space-y-3 px-2 sm:px-0 py-2 sm:py-0 pb-6 sm:pb-12"
        data-catalog-mode="${escapeHtml(activePosSettings.catalog_mode)}"
        data-grouping-mode="${escapeHtml(activePosSettings.grouping_mode)}"
        data-simple-click-mode="${escapeHtml(activePosSettings.simple_click_mode)}"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">

          <!-- KOLOM KIRI: KATALOG KASIR -->
          <div class="lg:col-span-8 space-y-3 pb-24 lg:pb-0">
            <!-- Toolbar Pencarian & Kategori -->
            <div class="bg-white rounded-lg border-0 shadow-none p-3 sm:p-3.5">
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <!-- Pencarian Cepat -->
                <div class="relative sm:col-span-7 lg:col-span-8">
                  <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                  <input
                    type="text"
                    id="pos-search-input"
                    value="${escapeHtml(filterState.search)}"
                    placeholder="Cari nama POS, nama produk, SKU, atau barcode..."
                    class="w-full h-9 sm:h-10 pl-9 pr-9 rounded-md border border-slate-300 text-sm text-slate-900 placeholder:text-xs sm:placeholder:text-sm placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none bg-white transition"
                  />
                  ${filterState.search ? `
                    <button type="button" id="btn-pos-clear-search" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer" title="Hapus pencarian">
                      <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                  ` : ''}
                </div>

                <!-- Filter Kategori -->
                <div class="sm:col-span-5 lg:col-span-4">
                  ${renderCategoryDropdownHtml(categories)}
                </div>
              </div>
            </div>

            <!-- Grid Produk -->
            ${renderCatalogGridHtml(groups)}
          </div>

          <!-- KOLOM KANAN: KERANJANG KASIR (DESKTOP) -->
          <div class="max-lg:hidden lg:!block lg:col-span-4 lg:sticky lg:top-4">
            ${renderCartPanelHtml()}
          </div>

        </div>

        ${renderMobileStickyBarHtml()}
        ${renderMobileCartDrawerHtml()}
      </div>
    `;

    bindEvents(container, groups);

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    if (isSearchFocused) {
      const nextSearch = container.querySelector('#pos-search-input');
      if (nextSearch) {
        nextSearch.focus();
        if (cursorStart !== null && cursorEnd !== null && typeof nextSearch.setSelectionRange === 'function') {
          try { nextSearch.setSelectionRange(cursorStart, cursorEnd); } catch (_) { }
        }
      }
    }
  }

  return {
    render,
    getPosSettings: () => ({ ...activePosSettings }),
    getCart: () => posCart.map(item => ({ ...item })),
    getCartTotals: getCartSummaryTotals,
    clearCart,
    openPaymentModal,
    handleConfirmPayment,
    _internal: {
      groupCatalogProducts,
      isSimplePosProduct,
      resolveRulesForConfig,
      calculateConfigUnitPricing,
      deductStockAfterOrder
    }
  };
})();

window.PosCashier = PosCashier;
