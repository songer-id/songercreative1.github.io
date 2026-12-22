/**
 * Songer Creative - Pengendali Daftar Produk Admin
 * Standar UI/UX Mobile-First seragam dengan Tambah Produk:
 *  - Mode Mobile (<768px): Kartu ringkas vertikal (md:hidden)
 *  - Mode Desktop (>=768px): Tabel 5 kolom bersih (hidden md:block)
 *  - Pencarian (nama etalase, nama POS kasir, SKU, barcode) & filter jenis/kategori/status
 *  - Sinkronisasi toggle status 2 mode & delegasi tunggal tombol Edit
 */

const ProductList = (() => {
  let filterState = {
    search: '',
    product_type: 'all',
    category_id: 'all',
    program: 'all',
    status: 'all',
    sort: 'created_desc'
  };

  let productToDelete = null;
  let restockProductId = null;
  let metricModalState = null;
  let programModalState = null;
  let expandedProductIds = new Set();
  let hasBoundGlobalDropdownListeners = false;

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
    if (!str) return '';
    return str.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getAppController() {
    return window.App || window.AdminApp || null;
  }

  function getProductTypeMeta(prod) {
    const rawType = String(prod?.product_type || '').trim().toLowerCase();
    const isNonPhysical = rawType === 'non_physical' || rawType === 'non_fisik';
    if (!isNonPhysical) {
      return {
        key: 'physical',
        label: 'Fisik',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
      };
    }
    const rawSub = String(prod?.non_physical_subtype || '').trim().toLowerCase();
    if (rawSub === 'service' || rawSub === 'jasa' || rawSub === 'layanan') {
      return {
        key: 'service',
        label: 'Jasa/Layanan',
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200'
      };
    }
    return {
      key: 'digital',
      label: 'Produk Digital',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200'
    };
  }

  const STATUS_TRIGGER_BASE_CLASS = 'bg-white text-slate-900 border-[var(--color-primary)] hover:bg-slate-50';
  const STATUS_TRIGGER_LAYOUT_CLASS = 'pl-status-trigger h-8 px-2.5 rounded-md border text-xs font-semibold flex items-center justify-between gap-1.5 transition cursor-pointer select-none w-[130px] shrink-0 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none';

  const STATUS_OPTIONS_META = [
    {
      key: 'both',
      label: 'Aktif Keduanya',
      triggerLabel: 'Aktif',
      actionLabel: 'Aktifkan di POS & Etalase',
      statusValue: 'published',
      isActiveValue: true,
      posVisibleValue: true,
      dotClass: 'bg-[var(--color-primary)]',
      triggerClass: STATUS_TRIGGER_BASE_CLASS,
      optionActiveClass: 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold'
    },
    {
      key: 'pos_only',
      label: 'POS Only',
      triggerLabel: 'POS Only',
      actionLabel: 'Tampilkan hanya di POS Kasir',
      statusValue: 'published',
      isActiveValue: false,
      posVisibleValue: true,
      dotClass: 'bg-sky-500',
      triggerClass: STATUS_TRIGGER_BASE_CLASS,
      optionActiveClass: 'bg-sky-50 text-sky-700 font-semibold'
    },
    {
      key: 'store_only',
      label: 'Etalase Only',
      triggerLabel: 'Etalase',
      actionLabel: 'Tampilkan hanya di Etalase Toko Online',
      statusValue: 'published',
      isActiveValue: true,
      posVisibleValue: false,
      dotClass: 'bg-indigo-500',
      triggerClass: STATUS_TRIGGER_BASE_CLASS,
      optionActiveClass: 'bg-indigo-50 text-indigo-700 font-semibold'
    },
    {
      key: 'paused',
      label: 'Jeda',
      triggerLabel: 'Jeda',
      actionLabel: 'Jeda (sembunyikan dari POS & Etalase)',
      statusValue: 'paused',
      isActiveValue: false,
      posVisibleValue: false,
      dotClass: 'bg-slate-400',
      triggerClass: STATUS_TRIGGER_BASE_CLASS,
      optionActiveClass: 'bg-slate-100 text-slate-800 font-semibold'
    },
    {
      key: 'draft',
      label: 'Draf',
      triggerLabel: 'Draf',
      actionLabel: 'Draf',
      statusValue: 'draft',
      isActiveValue: false,
      posVisibleValue: false,
      dotClass: 'bg-amber-500',
      triggerClass: STATUS_TRIGGER_BASE_CLASS,
      optionActiveClass: 'bg-amber-50 text-amber-700 font-semibold',
      dropdownHidden: true
    }
  ];

  function getStatusMetaByKey(statusKey) {
    if (statusKey === 'active') return STATUS_OPTIONS_META[0];
    return STATUS_OPTIONS_META.find(item => item.key === statusKey) || STATUS_OPTIONS_META[0];
  }

  function getProductStatusMeta(prod) {
    if (prod?.status === 'draft') {
      return getStatusMetaByKey('draft');
    }
    if (prod?.status === 'paused') {
      return getStatusMetaByKey('paused');
    }
    const isStoreActive = prod?.is_active !== false;
    const isPosVisible = prod?.pos_visible !== false;
    if (isStoreActive && isPosVisible) return getStatusMetaByKey('both');
    if (!isStoreActive && isPosVisible) return getStatusMetaByKey('pos_only');
    if (isStoreActive && !isPosVisible) return getStatusMetaByKey('store_only');
    return getStatusMetaByKey('paused');
  }

  function getProductPriceDisplay(prod) {
    const materials = Array.isArray(prod?.materials)
      ? prod.materials.filter(m => m && m.price !== '' && m.price !== null && m.price !== undefined && !isNaN(parseFloat(m.price)))
      : [];

    if ((prod?.has_variants || materials.length > 1) && materials.length > 0) {
      const prices = materials.map(m => parseFloat(m.price));
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      if (minPrice !== maxPrice) {
        return `${formatIDR(minPrice)} – ${formatIDR(maxPrice)}`;
      }
      return formatIDR(minPrice);
    }

    const basePrice = (typeof prod?.price === 'number' && !isNaN(prod.price))
      ? prod.price
      : (materials[0] ? parseFloat(materials[0].price) || 0 : 0);
    return formatIDR(basePrice);
  }

  function getProductSortPrice(prod) {
    const materials = Array.isArray(prod?.materials)
      ? prod.materials.filter(m => m && m.price !== '' && m.price !== null && m.price !== undefined && !isNaN(parseFloat(m.price)))
      : [];

    if ((prod?.has_variants || materials.length > 1) && materials.length > 0) {
      return Math.min(...materials.map(m => parseFloat(m.price)));
    }

    if (typeof prod?.price === 'number' && !isNaN(prod.price)) {
      return prod.price;
    }
    return materials[0] ? (parseFloat(materials[0].price) || 0) : 0;
  }

  function sortProducts(products, sortKey = 'id') {
    if (!Array.isArray(products)) return [];
    const list = products.slice();
    const key = String(sortKey || 'id');

    list.sort((a, b) => {
      if (key === 'updated_desc') {
        const tb = Date.parse(b?.updated_at || b?.created_at || '') || 0;
        const ta = Date.parse(a?.updated_at || a?.created_at || '') || 0;
        if (tb !== ta) return tb - ta;
      } else if (key === 'created_desc') {
        const tb = Date.parse(b?.created_at || '') || 0;
        const ta = Date.parse(a?.created_at || '') || 0;
        if (tb !== ta) return tb - ta;
      } else if (key === 'price_asc') {
        const pa = getProductSortPrice(a);
        const pb = getProductSortPrice(b);
        if (pa !== pb) return pa - pb;
      } else if (key === 'price_desc') {
        const pa = getProductSortPrice(a);
        const pb = getProductSortPrice(b);
        if (pa !== pb) return pb - pa;
      }
      return String(a?.id || '').localeCompare(String(b?.id || ''), undefined, { numeric: true, sensitivity: 'base' });
    });

    return list;
  }

  function formatProductShortDateTime(dateInput) {
    if (!dateInput) return '-';
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return '-';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} (${hours}:${minutes})`;
  }

  function flattenFinishingsObj(fins) {
    if (Array.isArray(fins)) return fins;
    if (fins && typeof fins === 'object') {
      return [
        ...(fins.main || []),
        ...(fins.extra_1 || []),
        ...(fins.extra_2 || []),
        ...(fins.extra_3 || [])
      ];
    }
    return [];
  }

  function persistExtraProductFieldsToStorage(id, extraFields) {
    if (!id || !extraFields || typeof localStorage === 'undefined') return;
    const tenant = (window.DB && typeof DB.getCurrentTenant === 'function') ? DB.getCurrentTenant() : null;
    const tid = tenant?.tenant_id || 'tenant-songer-001';
    const slug = tenant?.store_slug || 'songer-creative-01';
    const keys = Array.from(new Set([
      `pos_products_${slug}`,
      `pos_products_${tid}`,
      'pos_products_songer-creative-01',
      'pos_products_tenant-songer-001'
    ]));

    keys.forEach(k => {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return;
        let changed = false;
        const nextArr = arr.map(item => {
          if (item && item.id === id) {
            changed = true;
            return { ...item, ...extraFields };
          }
          return item;
        });
        if (changed) {
          localStorage.setItem(k, JSON.stringify(nextArr));
        }
      } catch (e) { }
    });
  }

  function getProductStockMeta(prod) {
    const stockModeTier1 = prod?.stock_mode_tiers?.tier1 || '';
    const materials = Array.isArray(prod?.materials) ? prod.materials : [];
    const hasExplicitMaterialStock = materials.some(m => m && m.stock !== undefined);
    const hasVariantStock = Boolean((prod?.has_variants || materials.length > 1) && materials.length > 0 && hasExplicitMaterialStock);

    if (hasVariantStock) {
      const unlimitedCount = materials.filter(m => m && (m.stock === null || m.is_unlimited_stock === true || String(m.stock || '').trim().toLowerCase() === 'unlimited')).length;
      const numericStocks = materials
        .filter(m => m && m.stock !== null && m.is_unlimited_stock !== true && String(m.stock || '').trim().toLowerCase() !== 'unlimited')
        .map(m => parseInt(m.stock, 10))
        .filter(n => !isNaN(n) && n >= 0);

      if (unlimitedCount === materials.length) {
        return {
          text: 'Unlimited',
          isUnlimited: true,
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
        };
      }

      const total = numericStocks.reduce((acc, n) => acc + n, 0);
      if (unlimitedCount > 0) {
        return {
          text: total > 0 ? `${total.toLocaleString('id-ID')}+ · Unlimited` : 'Unlimited',
          isUnlimited: true,
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
        };
      }

      if (numericStocks.length > 0) {
        return {
          text: `${total.toLocaleString('id-ID')} Unit`,
          isUnlimited: false,
          badgeClass: total <= 0
            ? 'bg-red-50 text-red-700 border-red-200'
            : (total <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200')
        };
      }
    }

    if (prod?.is_unlimited_stock || stockModeTier1 === 'unlimited' || prod?.stock === null) {
      return {
        text: 'Unlimited',
        isUnlimited: true,
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
      };
    }

    const stock = typeof prod?.stock === 'number' && !isNaN(prod.stock) ? prod.stock : 0;
    return {
      text: `${stock.toLocaleString('id-ID')} Unit`,
      isUnlimited: false,
      badgeClass: stock <= 0
        ? 'bg-red-50 text-red-700 border-red-200'
        : (stock <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200')
    };
  }

  function renderProductThumbHtml(prod, name, sizeClass = 'w-14 h-14') {
    const imgSrc = String(prod?.image_url || (Array.isArray(prod?.images) && prod.images.find(Boolean)) || '').trim();
    if (imgSrc) {
      return `
        <div class="${sizeClass} rounded-md border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
          <img src="${escapeHtml(imgSrc)}" alt="${name}" class="w-full h-full object-cover" onerror="this.onerror=null; const p=this.parentElement; if(p){ p.className='${sizeClass} rounded-md border border-slate-200 flex items-center justify-center shrink-0 bg-slate-100 text-slate-400'; p.innerHTML='<i data-lucide=\\'package\\' class=\\'w-5 h-5\\'></i>'; if(window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons(); }" />
        </div>
      `;
    }
    return `
      <div class="${sizeClass} rounded-md border border-slate-200 flex items-center justify-center shrink-0 bg-slate-100 text-slate-400">
        <i data-lucide="package" class="w-5 h-5"></i>
      </div>
    `;
  }

  function renderDiscountBadgeHtml(prod) {
    if (!prod?.has_monthly_discount) return '';
    const discVal = typeof prod.discount_value === 'number' ? prod.discount_value : parseFloat(prod.discount_value || 0);
    if (!discVal || isNaN(discVal)) return '';
    const discStr = prod.discount_type === 'percent' ? `${discVal}%` : `-${formatIDR(discVal)}`;
    return `
      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <i data-lucide="tag" class="w-2.5 h-2.5"></i> Promo ${discStr}
      </span>
    `;
  }

  function checkStorefrontActivationRequirements(prod) {
    if (!prod || typeof prod !== 'object') {
      return { isComplete: false, missing: ['data_produk'] };
    }
    const missing = [];
    const hasCoverImage = (Array.isArray(prod.images) && prod.images.some(img => Boolean(String(img || '').trim()))) ||
      Boolean(prod.image_url && String(prod.image_url).trim() !== '');
    if (!hasCoverImage) missing.push('images');

    const cardVar = String(prod.card_variant || '').trim().toUpperCase();
    if (!['A', 'B', 'C'].includes(cardVar)) missing.push('card_variant');

    const cleanDesc = String(prod.description || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim();
    if (!cleanDesc) missing.push('description');

    const normType = (typeof DB !== 'undefined' && typeof DB.normalizeProductType === 'function')
      ? DB.normalizeProductType(prod.product_type)
      : ((String(prod.product_type || '').trim().toLowerCase() === 'non_physical' || String(prod.product_type || '').trim().toLowerCase() === 'non_fisik') ? 'non_physical' : 'physical');

    if (normType === 'physical' && prod.has_shipping !== false) {
      const sc = prod.shipping_config || {};
      const weightNum = parseFloat(sc.weight);
      const hasCouriers = Array.isArray(sc.couriers) && sc.couriers.length > 0;
      if (isNaN(weightNum) || weightNum <= 0 || !hasCouriers) {
        missing.push('shipping');
      }
    }

    return {
      isComplete: missing.length === 0,
      missing
    };
  }

  function renderStatusDropdownHtml(prod, statusMeta) {
    const prodId = escapeHtml(prod.id);
    const closedLabel = statusMeta.triggerLabel || statusMeta.label;
    return `
      <div class="relative inline-block pl-status-select" data-id="${prodId}" data-status-key="${statusMeta.key}">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded="false"
          title="${escapeHtml(statusMeta.label)}"
          class="${STATUS_TRIGGER_LAYOUT_CLASS} ${statusMeta.triggerClass}"
        >
          <span class="inline-flex items-center gap-1.5 min-w-0 truncate">
            <span class="pl-status-dot w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}"></span>
            <span class="pl-status-label truncate">${escapeHtml(closedLabel)}</span>
          </span>
          <i class="bi bi-chevron-down pl-status-chevron text-[11px] text-[var(--color-primary)] shrink-0 transition-transform duration-150"></i>
        </button>
        <div
          role="listbox"
          class="pl-status-popover hidden fixed bg-white border border-slate-200 rounded-md shadow-lg p-1 z-[70] min-w-[164px] max-h-60 overflow-y-auto"
        >
          ${STATUS_OPTIONS_META.filter(opt => !opt.dropdownHidden).map(opt => {
            const isSelected = opt.key === statusMeta.key;
            return `
              <button
                type="button"
                role="option"
                aria-selected="${isSelected ? 'true' : 'false'}"
                data-value="${opt.key}"
                title="${opt.actionLabel}"
                class="pl-status-option w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs text-left transition cursor-pointer ${isSelected ? opt.optionActiveClass : 'text-slate-700 hover:bg-slate-100/70 font-normal'}"
              >
                <span class="inline-flex items-center gap-2 truncate">
                  <span class="w-2 h-2 rounded-full shrink-0 ${opt.dotClass}"></span>
                  <span class="truncate">${opt.label}</span>
                </span>
                ${isSelected ? '<i class="bi bi-check2 text-sm font-bold shrink-0"></i>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderStockTriggerHtml(prod, stockMeta) {
    return `
      <button
        type="button"
        class="btn-open-restock font-mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${stockMeta.badgeClass}"
        data-id="${escapeHtml(prod.id)}"
        title="Klik untuk atur stok produk"
      >
        <span>${escapeHtml(stockMeta.text)}</span>
        <i class="bi bi-pencil-square text-[10px] opacity-65"></i>
      </button>
    `;
  }

  function getProductMetricMeta(prod) {
    const metrics = prod?.admin_card_preview_metrics || {};
    const salesSrc = metrics?.sales?.source === 'manual' ? 'manual' : 'auto';
    const manualSalesRaw = metrics?.sales?.manual_value;
    const hasManualSales = salesSrc === 'manual' && manualSalesRaw !== null && manualSalesRaw !== undefined && String(manualSalesRaw).trim() !== '' && !isNaN(Number(manualSalesRaw));
    const salesValue = hasManualSales ? Math.max(0, Math.round(Number(manualSalesRaw))) : Math.max(0, Math.round(Number(prod?.sales_count || 0)));

    const ratingSrc = metrics?.rating?.source === 'manual' ? 'manual' : 'auto';
    const manualRatingRaw = metrics?.rating?.manual_value;
    const hasManualRating = ratingSrc === 'manual' && manualRatingRaw !== null && manualRatingRaw !== undefined && String(manualRatingRaw).trim() !== '' && !isNaN(Number(manualRatingRaw));
    const ratingRaw = hasManualRating ? Number(manualRatingRaw) : Number(prod?.rating_avg || 0);
    const ratingValue = Math.min(5, Math.max(0, isNaN(ratingRaw) ? 0 : ratingRaw));

    const cfg = prod?.card_config && typeof prod.card_config === 'object' ? prod.card_config : null;
    const isSalesVisible = prod?.show_sales !== undefined
      ? Boolean(prod.show_sales)
      : (cfg ? (cfg.show_sales !== false && cfg.show_sales_count !== false) : true);
    const isRatingVisible = prod?.show_rating !== undefined
      ? Boolean(prod.show_rating)
      : (cfg ? cfg.show_rating !== false : true);

    return {
      salesValue,
      salesSource: salesSrc,
      isSalesVisible,
      ratingValue,
      ratingSource: ratingSrc,
      isRatingVisible,
      reviewCount: Math.max(0, Math.round(Number(prod?.review_count || 0)))
    };
  }

  function getProductProgramsMeta(prod) {
    const programs = [];
    const hasMonthly = Boolean(prod?.auto_monthly_promo || prod?.include_in_monthly_promo);
    const hasDaily = Boolean(prod?.has_daily_promo || prod?.has_monthly_discount);
    const hasAffiliate = Boolean(prod?.has_affiliate_commission);
    const dailyLabel = String(prod?.monthly_promo_label || '').trim() || 'Promo Harian';

    if (hasMonthly) {
      programs.push({
        key: 'monthly',
        label: 'Promo Bulanan'
      });
    }
    if (hasDaily) {
      programs.push({
        key: 'daily',
        label: dailyLabel
      });
    }
    if (hasAffiliate) {
      programs.push({
        key: 'affiliate',
        label: 'Afiliasi'
      });
    }
    return programs;
  }

  function renderProgramsBadgesHtml(prod, compact = false) {
    const count = getProductProgramsMeta(prod).length;
    if (count === 0) {
      return `<span class="pl-program-badge text-xs text-slate-400 font-medium cursor-default">-</span>`;
    }
    const sizeCls = compact ? 'text-[11px]' : 'text-xs';
    return `<span class="pl-program-badge inline-flex items-center ${sizeCls} font-semibold text-[var(--color-primary)] bg-transparent cursor-default">${count} Program Aktif</span>`;
  }

  function formatProgramValueShort(unitType, rawVal) {
    const n = parseFloat(rawVal);
    if (isNaN(n) || n <= 0) return '';
    return unitType === 'percent' ? `${n}%` : formatIDR(n);
  }

  function renderProductDetailPanelHtml(prod) {
    const prodId = escapeHtml(prod.id);
    const metricMeta = getProductMetricMeta(prod);
    const salesDisplay = metricMeta.salesValue.toLocaleString('id-ID');
    const ratingDisplay = metricMeta.ratingValue.toFixed(1);
    const reviewDisplay = metricMeta.reviewCount.toLocaleString('id-ID');

    const hasMonthly = Boolean(prod?.auto_monthly_promo || prod?.include_in_monthly_promo);
    const mUnit = (String(prod?.monthly_discount_type || 'percent').toLowerCase() === 'percent') ? 'percent' : 'nominal';
    const mValStr = formatProgramValueShort(mUnit, prod?.monthly_discount_value);
    const isMonthlyConfigured = hasMonthly || Boolean(mValStr);

    const hasDaily = Boolean(prod?.has_daily_promo || prod?.has_monthly_discount);
    const dailyLabel = String(prod?.monthly_promo_label || '').trim() || 'Promo Harian';
    const dUnit = (!prod?.discount_type || String(prod.discount_type).toLowerCase() === 'percent') ? 'percent' : 'nominal';
    const dValStr = formatProgramValueShort(dUnit, prod?.discount_value);
    const isDailyConfigured = hasDaily || Boolean(dValStr);

    const hasAffiliate = Boolean(prod?.has_affiliate_commission);
    const affMode = String(prod?.affiliate_commission_mode || 'single').toLowerCase();
    const isTieredAff = affMode === 'tiered';
    const affUnitRaw = String(isTieredAff ? (prod?.affiliate_commission_tier_unit || 'percentage') : (prod?.affiliate_commission_unit || 'percentage')).toLowerCase();
    const affUnit = (affUnitRaw === 'percentage' || affUnitRaw === 'percent') ? 'percent' : 'nominal';
    const firstAffTier = Array.isArray(prod?.affiliate_commission_tiers) ? prod.affiliate_commission_tiers[0] : null;
    const affRawVal = isTieredAff
      ? (prod?.affiliate_effective_unit_commission || (firstAffTier ? (firstAffTier.value ?? firstAffTier.commission_val ?? firstAffTier.commission_pct ?? '') : ''))
      : prod?.affiliate_commission_value;
    const affValStr = formatProgramValueShort(affUnit, affRawVal);
    const affHasTiers = isTieredAff && Array.isArray(prod?.affiliate_commission_tiers) && prod.affiliate_commission_tiers.length > 0;
    const isAffiliateConfigured = hasAffiliate || Boolean(affValStr) || affHasTiers;

    const programChips = [
      {
        key: 'monthly',
        checked: hasMonthly,
        configured: isMonthlyConfigured,
        activeText: mValStr ? `Promo Bulanan ${mValStr}` : 'Promo Bulanan',
        inactiveText: 'Promo Bulanan',
        editAria: 'Edit Promo Bulanan'
      },
      {
        key: 'daily',
        checked: hasDaily,
        configured: isDailyConfigured,
        activeText: dValStr ? `${dailyLabel} ${dValStr}` : dailyLabel,
        inactiveText: 'Promo Harian',
        editAria: `Edit ${dailyLabel}`
      },
      {
        key: 'affiliate',
        checked: hasAffiliate,
        configured: isAffiliateConfigured,
        activeText: `Afiliasi${affValStr ? ' ' + affValStr : ''}${isTieredAff ? ' (Grosir)' : ''}`,
        inactiveText: 'Afiliasi',
        editAria: 'Edit Program Afiliasi'
      }
    ];

    const createdText = formatProductShortDateTime(prod?.created_at);
    const updatedText = formatProductShortDateTime(prod?.updated_at || prod?.created_at);

    return `
      <div class="product-detail-panel bg-slate-50/70 border-t border-slate-100 px-3.5 py-2 sm:px-4 sm:py-2.5 cursor-default" data-detail-for="${prodId}">
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px] sm:text-xs">
          <!-- Bagian Kiri: Statistik & Program Aktif -->
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600">
            <span class="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-0.5">
              <span>Terjual: <strong class="font-mono font-semibold text-slate-900">${salesDisplay}</strong></span>
              <button
                type="button"
                class="btn-toggle-metric-vis p-0.5 rounded text-slate-400 hover:text-[var(--color-primary)] transition cursor-pointer"
                data-id="${prodId}"
                data-metric="sales"
                title="${metricMeta.isSalesVisible ? 'Sembunyikan Terjual di etalase' : 'Tampilkan Terjual di etalase'}"
                aria-label="Toggle Tampil Terjual"
              >
                <i class="bi ${metricMeta.isSalesVisible ? 'bi-eye text-[var(--color-primary)]' : 'bi-eye-slash text-slate-400'} text-xs"></i>
              </button>
              <button
                type="button"
                class="btn-edit-metric p-0.5 rounded text-slate-400 hover:text-[var(--color-primary)] transition cursor-pointer"
                data-id="${prodId}"
                data-metric="sales"
                title="Edit Terjual"
                aria-label="Edit Terjual"
              >
                <i class="bi bi-gear text-[10px]"></i>
              </button>
            </span>

            <span class="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-0.5">
              <span>Rating: <strong class="font-mono font-semibold text-slate-900">${ratingDisplay}</strong></span>
              <button
                type="button"
                class="btn-toggle-metric-vis p-0.5 rounded text-slate-400 hover:text-[var(--color-primary)] transition cursor-pointer"
                data-id="${prodId}"
                data-metric="rating"
                title="${metricMeta.isRatingVisible ? 'Sembunyikan Rating di etalase' : 'Tampilkan Rating di etalase'}"
                aria-label="Toggle Tampil Rating"
              >
                <i class="bi ${metricMeta.isRatingVisible ? 'bi-eye text-[var(--color-primary)]' : 'bi-eye-slash text-slate-400'} text-xs"></i>
              </button>
              <button
                type="button"
                class="btn-edit-metric p-0.5 rounded text-slate-400 hover:text-[var(--color-primary)] transition cursor-pointer"
                data-id="${prodId}"
                data-metric="rating"
                title="Edit Rating"
                aria-label="Edit Rating"
              >
                <i class="bi bi-gear text-[10px]"></i>
              </button>
            </span>

            <button
              type="button"
              class="btn-open-product-reviews inline-flex items-center gap-1 bg-white border border-slate-200 hover:border-[var(--color-primary)] rounded-md px-2 py-0.5 text-slate-600 hover:text-[var(--color-primary)] transition cursor-pointer"
              data-id="${prodId}"
              title="Buka Menu Ulasan Produk"
            >
              <span>Ulasan: <strong class="font-mono font-semibold">${reviewDisplay}</strong></span>
              <i class="bi bi-box-arrow-up-right text-[10px] opacity-70"></i>
            </button>

            <span class="text-slate-300">|</span>

            ${programChips.map(chip => {
              if (!chip.configured) {
                return `
                  <span class="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-400 font-normal">
                    <span class="truncate">${escapeHtml(chip.inactiveText)}</span>
                  </span>
                `;
              }
              return `
                <span class="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 transition ${chip.checked ? 'border-[var(--color-primary)]/30 bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'border-slate-200 bg-white text-slate-400 font-normal'}">
                  <span class="truncate">${escapeHtml(chip.activeText)}</span>
                  <input
                    type="checkbox"
                    class="chk-toggle-program w-3 h-3 rounded border-slate-300 cursor-pointer accent-[var(--color-primary)]"
                    data-id="${prodId}"
                    data-program="${chip.key}"
                    ${chip.checked ? 'checked' : ''}
                    aria-label="Aktifkan ${escapeHtml(chip.activeText)}"
                  />
                  <button
                    type="button"
                    class="btn-edit-program p-0.5 rounded transition cursor-pointer ${chip.checked ? 'text-[var(--color-primary)]/70 hover:text-[var(--color-primary)]' : 'text-slate-400 hover:text-[var(--color-primary)]'}"
                    data-id="${prodId}"
                    data-program="${chip.key}"
                    title="${escapeHtml(chip.editAria)}"
                    aria-label="${escapeHtml(chip.editAria)}"
                  >
                    <i class="bi bi-gear text-[10px]"></i>
                  </button>
                </span>
              `;
            }).join('')}
          </div>

          <!-- Bagian Kanan: Tanggal Ditambahkan & Diperbarui -->
          <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px]">
            <span class="text-slate-500">Ditambahkan: <strong class="font-mono font-medium">${escapeHtml(createdText)}</strong></span>
            <span class="hidden sm:inline text-slate-300">|</span>
            <span style="color: var(--color-primary);">Diperbarui: <strong class="font-mono font-semibold">${escapeHtml(updatedText)}</strong></span>
          </div>
        </div>
      </div>
    `;
  }

  function renderActionDropdownHtml(prodId, escapedName, triggerSizeClass = 'w-8 h-8') {
    return `
      <div class="relative inline-block pl-action-select" data-id="${prodId}">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded="false"
          title="Aksi produk"
          class="pl-action-trigger ${triggerSizeClass} rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition inline-flex items-center justify-center cursor-pointer"
        >
          <i class="bi bi-chevron-down pl-action-chevron text-xs transition-transform duration-150"></i>
        </button>
        <div
          role="menu"
          class="pl-action-popover hidden fixed bg-white border border-slate-200 rounded-md shadow-lg p-1 z-[70] min-w-[160px] text-left"
        >
          <button
            type="button"
            role="menuitem"
            class="btn-edit-product pl-action-option w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-slate-700 hover:bg-slate-100/80 hover:text-[var(--color-primary)] text-left transition cursor-pointer"
            data-id="${prodId}"
          >
            <i data-lucide="edit-3" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Edit</span>
          </button>
          <a
            href="#"
            role="menuitem"
            class="btn-preview-product-dummy pl-action-option w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-slate-700 hover:bg-slate-100/80 hover:text-[var(--color-primary)] text-left transition cursor-pointer"
            data-id="${prodId}"
          >
            <i data-lucide="eye" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Pratinjau</span>
          </a>
          <a
            href="#"
            role="menuitem"
            class="btn-share-product-dummy pl-action-option w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-slate-700 hover:bg-slate-100/80 hover:text-[var(--color-primary)] text-left transition cursor-pointer"
            data-id="${prodId}"
          >
            <i data-lucide="share-2" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Bagikan</span>
          </a>
          <div class="my-1 border-t border-slate-100"></div>
          <button
            type="button"
            role="menuitem"
            class="btn-delete-product pl-action-option w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-rose-600 hover:bg-rose-50 text-left font-medium transition cursor-pointer"
            data-id="${prodId}"
            data-name="${escapedName}"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Hapus</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderProductMobileCard(prod) {
    if (!prod) return '';
    const prodId = escapeHtml(prod.id);
    const nameRaw = String(prod.name || 'Produk Tanpa Nama').trim();
    const name = escapeHtml(nameRaw);
    const posNameRaw = String(prod.pos_name || '').trim();
    const posDisplayName = posNameRaw || nameRaw;

    const statusMeta = getProductStatusMeta(prod);
    const priceText = getProductPriceDisplay(prod);
    const stockMeta = getProductStockMeta(prod);
    const programBadges = renderProgramsBadgesHtml(prod, true);
    const categoryName = escapeHtml(prod.category_name || (prod.category && prod.category.name) || 'Umum');
    const subCategoryName = prod.sub_category_name
      ? ' › ' + escapeHtml(prod.sub_category_name)
      : (prod.sub_category && prod.sub_category.name ? ' › ' + escapeHtml(prod.sub_category.name) : '');
    const isExpanded = expandedProductIds.has(String(prod.id));

    return `
      <div class="bg-white rounded-lg border border-slate-200/80 overflow-hidden" data-id="${prodId}">
        <div class="product-card-trigger p-3 space-y-2.5 cursor-pointer" data-id="${prodId}">
          <!-- Baris Atas: Foto + Nama Etalase / POS (1 Baris) + Badge Program -->
          <div class="flex items-start gap-3 min-w-0">
            ${renderProductThumbHtml(prod, name, 'w-14 h-14')}
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-slate-900 leading-snug truncate block w-full" title="${name}">${name}</div>
              <div class="text-[11px] text-slate-500 mt-0.5 truncate block w-full" title="ID Produk: ${prodId} | POS: ${escapeHtml(posDisplayName)}">
                <span class="font-mono font-semibold" style="color: var(--color-primary);">ID Produk: ${prodId}</span>
                <span class="text-slate-300 mx-1">|</span>
                <span>POS: ${escapeHtml(posDisplayName)}</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5 truncate block w-full">${categoryName}${subCategoryName}</div>
              <div class="flex items-center flex-wrap gap-1.5 mt-1.5">
                ${programBadges}
              </div>
            </div>
          </div>

          <!-- Baris Tengah: Harga & Stok (Klik untuk Re-Stok) -->
          <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div class="font-mono text-xs font-semibold text-slate-900">${escapeHtml(priceText)}</div>
            ${renderStockTriggerHtml(prod, stockMeta)}
          </div>

          <!-- Baris Bawah: Dropdown Status & Dropdown Aksi -->
          <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div>${renderStatusDropdownHtml(prod, statusMeta)}</div>
            <div>${renderActionDropdownHtml(prodId, name, 'w-8 h-8')}</div>
          </div>
        </div>

        <div class="product-detail-container ${isExpanded ? '' : 'hidden'}" data-detail-for="${prodId}">
          ${renderProductDetailPanelHtml(prod)}
        </div>
      </div>
    `;
  }

  function renderProductDesktopRow(prod) {
    if (!prod) return '';
    const prodId = escapeHtml(prod.id);
    const nameRaw = String(prod.name || 'Produk Tanpa Nama').trim();
    const name = escapeHtml(nameRaw);
    const posNameRaw = String(prod.pos_name || '').trim();
    const posDisplayName = posNameRaw || nameRaw;

    const statusMeta = getProductStatusMeta(prod);
    const priceText = getProductPriceDisplay(prod);
    const stockMeta = getProductStockMeta(prod);
    const programBadges = renderProgramsBadgesHtml(prod, false);
    const categoryName = escapeHtml(prod.category_name || (prod.category && prod.category.name) || 'Umum');
    const subCategoryName = prod.sub_category_name
      ? ' › ' + escapeHtml(prod.sub_category_name)
      : (prod.sub_category && prod.sub_category.name ? ' › ' + escapeHtml(prod.sub_category.name) : '');
    const isExpanded = expandedProductIds.has(String(prod.id));

    return `
      <tr class="product-row-trigger hover:bg-slate-50/80 transition group cursor-pointer ${isExpanded ? 'bg-slate-50/60' : ''}" data-id="${prodId}">
        <!-- 1. Produk -->
        <td class="p-3.5 align-middle max-w-[280px] xl:max-w-[340px]">
          <div class="flex items-center gap-3 min-w-0">
            ${renderProductThumbHtml(prod, name, 'w-12 h-12')}
            <div class="min-w-0 flex-1">
              <div class="text-sm font-medium text-slate-900 group-hover:text-[var(--color-primary)] transition truncate block max-w-[210px] xl:max-w-[270px]" title="${name}">${name}</div>
              <div class="text-[11px] text-slate-500 mt-0.5 truncate block max-w-[210px] xl:max-w-[270px]" title="ID Produk: ${prodId} | POS: ${escapeHtml(posDisplayName)}">
                <span class="font-mono font-semibold" style="color: var(--color-primary);">ID Produk: ${prodId}</span>
                <span class="text-slate-300 mx-1">|</span>
                <span>POS: ${escapeHtml(posDisplayName)}</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5 truncate block max-w-[210px] xl:max-w-[270px]">${categoryName}${subCategoryName}</div>
            </div>
          </div>
        </td>

        <!-- 2. Stok (Klik untuk Re-Stok) -->
        <td class="p-3.5 align-middle whitespace-nowrap">
          ${renderStockTriggerHtml(prod, stockMeta)}
        </td>

        <!-- 3. Harga -->
        <td class="p-3.5 align-middle max-w-[125px] whitespace-normal">
          <div class="font-mono text-xs font-semibold text-slate-900 max-w-[120px] whitespace-normal break-words leading-snug line-clamp-2" title="${escapeHtml(priceText)}">${escapeHtml(priceText)}</div>
        </td>

        <!-- 4. Status -->
        <td class="p-3.5 align-middle whitespace-nowrap">
          ${renderStatusDropdownHtml(prod, statusMeta)}
        </td>

        <!-- 5. Program -->
        <td class="p-3.5 align-middle">
          <div class="flex items-center flex-wrap gap-1">
            ${programBadges}
          </div>
        </td>

        <!-- 6. Aksi -->
        <td class="p-3.5 align-middle whitespace-nowrap text-right">
          ${renderActionDropdownHtml(prodId, name, 'w-8 h-8')}
        </td>
      </tr>
      <tr class="product-detail-row ${isExpanded ? '' : 'hidden'}" data-detail-for="${prodId}">
        <td colspan="6" class="p-0">
          ${renderProductDetailPanelHtml(prod)}
        </td>
      </tr>
    `;
  }

  function closeAllFilterDropdowns() {
    document.querySelectorAll('.pl-select-popover, .pl-status-popover, .pl-action-popover').forEach(pop => pop.classList.add('hidden'));
    document.querySelectorAll('.pl-select-chevron, .pl-status-chevron').forEach(chev => chev.classList.remove('rotate-180'));
    document.querySelectorAll('.pl-action-chevron').forEach(chev => {
      chev.classList.remove('bi-chevron-up');
      chev.classList.add('bi-chevron-down');
    });
    document.querySelectorAll('.pl-select-trigger, .pl-status-trigger, .pl-action-trigger').forEach(trig => trig.setAttribute('aria-expanded', 'false'));
  }

  function bindGlobalFilterDropdownListeners() {
    if (hasBoundGlobalDropdownListeners) return;
    hasBoundGlobalDropdownListeners = true;

    document.addEventListener('click', e => {
      if (!e.target || typeof e.target.closest !== 'function') return;
      if (!e.target.closest('.pl-custom-select') && !e.target.closest('.pl-status-select') && !e.target.closest('.pl-action-select')) {
        closeAllFilterDropdowns();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeAllFilterDropdowns();
        [
          { id: 'modal-restock', reset: () => { restockProductId = null; } },
          { id: 'modal-metric-edit', reset: () => { metricModalState = null; } },
          { id: 'modal-program-edit', reset: () => { programModalState = null; } }
        ].forEach(item => {
          const el = document.getElementById(item.id);
          if (el && !el.classList.contains('hidden')) {
            el.classList.add('hidden');
            item.reset();
          }
        });
      }
    });

    document.addEventListener('scroll', e => {
      if (e.target && e.target.classList && (e.target.classList.contains('pl-status-popover') || e.target.classList.contains('pl-select-popover') || e.target.classList.contains('pl-action-popover'))) {
        return;
      }
      if (document.querySelector('.pl-status-popover:not(.hidden), .pl-action-popover:not(.hidden)')) {
        closeAllFilterDropdowns();
      }
    }, true);

    window.addEventListener('resize', () => {
      if (document.querySelector('.pl-status-popover:not(.hidden), .pl-action-popover:not(.hidden)')) {
        closeAllFilterDropdowns();
      }
    });
  }

  function renderFilterDropdown({ filterKey, triggerId, selectedValue, options, wrapperClass = '', triggerClass = '', popoverClass = '', leadingIconClass = '' }) {
    const safeOptions = Array.isArray(options) ? options : [];
    const currentOpt = safeOptions.find(opt => String(opt.value) === String(selectedValue)) || safeOptions[0] || { value: 'all', label: 'Pilih...' };
    const effectiveWrapperClass = wrapperClass || 'w-full';
    const effectiveTriggerClass = triggerClass || 'w-full';
    const effectivePopoverClass = popoverClass || 'left-0 right-0';

    return `
      <div class="relative pl-custom-select ${effectiveWrapperClass}" data-filter-key="${escapeHtml(filterKey)}">
        <button
          type="button"
          id="${escapeHtml(triggerId)}"
          aria-haspopup="listbox"
          aria-expanded="false"
          title="${escapeHtml(currentOpt.label)}"
          class="pl-select-trigger ${effectiveTriggerClass} h-9 sm:h-10 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm font-normal text-slate-800 flex items-center justify-between gap-2 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition cursor-pointer select-none"
        >
          <span class="inline-flex items-center gap-1.5 min-w-0 flex-1">
            ${leadingIconClass ? `<i class="${escapeHtml(leadingIconClass)} text-xs text-slate-500 shrink-0"></i>` : ''}
            <span class="block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap truncate text-left">${escapeHtml(currentOpt.label)}</span>
          </span>
          <i class="bi bi-chevron-down pl-select-chevron text-xs text-slate-400 shrink-0 transition-transform duration-150"></i>
        </button>
        <div
          role="listbox"
          class="pl-select-popover hidden absolute ${effectivePopoverClass} top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg p-1 z-50 max-h-60 overflow-y-auto"
        >
          ${safeOptions.map(opt => {
            const isSelected = String(opt.value) === String(currentOpt.value);
            return `
              <button
                type="button"
                role="option"
                aria-selected="${isSelected ? 'true' : 'false'}"
                data-value="${escapeHtml(opt.value)}"
                class="pl-select-option w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs text-left transition cursor-pointer ${isSelected ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'text-slate-700 hover:bg-slate-100/70 font-normal'}"
              >
                <span class="truncate">${escapeHtml(opt.label)}</span>
                ${isSelected ? '<i class="bi bi-check2 text-sm font-bold shrink-0"></i>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderEmptyState() {
    return `
      <div class="bg-white rounded-lg border-0 shadow-none p-8 sm:p-10 text-center">
        <div class="max-w-md mx-auto flex flex-col items-center">
          <div class="w-14 h-14 rounded-lg bg-slate-100 text-slate-500 border border-slate-200 flex items-center justify-center mb-3">
            <i data-lucide="package-search" class="w-7 h-7"></i>
          </div>
          <h4 class="font-bold text-slate-900 text-sm sm:text-base">Belum Ada Produk Ditemukan</h4>
          <p class="text-xs text-slate-500 mt-1 mb-5 leading-relaxed">
            Belum ada produk yang cocok dengan kata kunci atau filter saat ini.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" id="btn-empty-add-product" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition flex items-center gap-1.5 cursor-pointer">
              <i class="bi bi-plus-lg text-xs"></i>
              <span>Produk Baru</span>
            </button>
            <button type="button" id="btn-reset-filter" class="px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-none transition cursor-pointer">
              Reset Filter
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderProductRowsSafe(products) {
    const mobileCards = [];
    const desktopRows = [];

    if (!Array.isArray(products) || products.length === 0) {
      return { mobileHtml: '', desktopHtml: '', renderedCount: 0 };
    }

    for (let i = 0; i < products.length; i++) {
      const prod = products[i];
      if (!prod) continue;
      try {
        const mobileHtml = renderProductMobileCard(prod);
        const desktopHtml = renderProductDesktopRow(prod);
        if (mobileHtml) mobileCards.push(mobileHtml);
        if (desktopHtml) desktopRows.push(desktopHtml);
      } catch (rowErr) {
        console.error(`[ProductList] Gagal merender produk #${i}:`, rowErr, prod);
      }
    }

    return {
      mobileHtml: mobileCards.join(''),
      desktopHtml: desktopRows.join(''),
      renderedCount: Math.max(mobileCards.length, desktopRows.length)
    };
  }

  function renderProductsSectionHtml(products) {
    if (!Array.isArray(products) || products.length === 0) {
      return renderEmptyState();
    }

    const { mobileHtml, desktopHtml, renderedCount } = renderProductRowsSafe(products);
    if (renderedCount === 0) {
      return renderEmptyState();
    }

    // Catatan: Jangan pakai class Tailwind `.hidden` pada #product-list-desktop-container
    // karena css/admin.css mendefinisikan `.hidden { display: none !important; }`
    // yang menimpa `.md:block` di viewport desktop.
    return `
      <!-- Mode Mobile (<768px): Kartu Ringkas Vertikal -->
      <div id="product-list-mobile-container" class="space-y-2.5">
        ${mobileHtml}
      </div>

      <!-- Mode Desktop (>=768px): Tabel 6 Kolom Bersih -->
      <div id="product-list-desktop-container" class="bg-white rounded-lg border-0 shadow-none overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th class="p-3.5 min-w-[220px]">Produk</th>
                <th class="p-3.5 min-w-[115px]">Stok</th>
                <th class="p-3.5 min-w-[130px]">Harga</th>
                <th class="p-3.5 min-w-[150px]">Status</th>
                <th class="p-3.5 min-w-[135px]">Program</th>
                <th class="p-3.5 w-20 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody id="product-list-desktop-body" class="divide-y divide-slate-100">
              ${desktopHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderList() {
    const container = document.getElementById('list-container');
    if (!container) return;

    // Pertahankan fokus dan posisi kursor saat mengetik pencarian
    const activeEl = document.activeElement;
    const isSearchFocused = activeEl && activeEl.id === 'search-product-input';
    const cursorStart = isSearchFocused ? activeEl.selectionStart : null;
    const cursorEnd = isSearchFocused ? activeEl.selectionEnd : null;

    let products = [];
    let allProducts = [];
    let allCategories = [];

    try {
      if (window.DB && typeof DB.getProducts === 'function') {
        products = DB.getProducts(filterState) || [];
        allProducts = DB.getProducts() || [];
        allCategories = (typeof DB.getCategories === 'function') ? DB.getCategories() : [];
      }
      if (filterState.program && filterState.program !== 'all') {
        products = products.filter(p => {
          const hasMonthly = Boolean(p?.auto_monthly_promo || p?.include_in_monthly_promo);
          const hasDaily = Boolean(p?.has_daily_promo || p?.has_monthly_discount);
          const hasAffiliate = Boolean(p?.has_affiliate_commission);
          if (filterState.program === 'monthly_promo') return hasMonthly;
          if (filterState.program === 'daily_promo') return hasDaily;
          if (filterState.program === 'affiliate') return hasAffiliate;
          if (filterState.program === 'none') return !hasMonthly && !hasDaily && !hasAffiliate;
          return true;
        });
      }
      products = sortProducts(products, filterState.sort);
    } catch (err) {
      console.error('[ProductList] Gagal memuat data produk:', err);
    }

    const totalCount = allProducts.length;
    const activeCount = allProducts.filter(p => p && p.status !== 'draft' && p.status !== 'paused' && p.is_active === true).length;
    const posOnlyCount = allProducts.filter(p => p && p.status !== 'draft' && p.status !== 'paused' && p.is_active === false && p.pos_visible !== false).length;
    const pausedCount = allProducts.filter(p => p && p.status === 'paused').length;
    const draftCount = allProducts.filter(p => p && p.status === 'draft').length;

    const productTypeOptions = [
      { value: 'all', label: 'Semua Jenis' },
      { value: 'physical', label: 'Fisik' },
      { value: 'digital', label: 'Produk Digital' },
      { value: 'service', label: 'Jasa/Layanan' }
    ];

    const categoryOptions = [
      { value: 'all', label: 'Semua Kategori' },
      ...allCategories.map(c => ({ value: String(c.id), label: String(c.name || 'Kategori') }))
    ];

    const programOptions = [
      { value: 'all', label: 'Semua Program' },
      { value: 'monthly_promo', label: 'Promo Bulanan' },
      { value: 'daily_promo', label: 'Promo Harian' },
      { value: 'affiliate', label: 'Afiliasi' },
      { value: 'none', label: 'Tanpa Program' }
    ];

    const sortOptions = [
      { value: 'created_desc', label: 'Produk Terbaru' },
      { value: 'price_desc', label: 'Produk Termahal' },
      { value: 'price_asc', label: 'Produk Termurah' },
      { value: 'id', label: 'ID Produk' },
      { value: 'updated_desc', label: 'Terakhir Diperbarui' }
    ];

    const statCardClass = 'bg-white rounded-lg border-0 shadow-none p-3.5 sm:p-4 flex items-center gap-3';

    try {
      container.innerHTML = `
        <style id="product-list-responsive-style">
          #product-list-mobile-container { display: block; }
          #product-list-desktop-container { display: none; }
          @media (min-width: 768px) {
            #product-list-mobile-container { display: none; }
            #product-list-desktop-container { display: block; }
          }
        </style>
        <div class="w-full max-w-none space-y-3 px-2 sm:px-0 py-2 sm:py-0 pb-6 sm:pb-12">

          <!-- Baris 1: 5 Kartu Statistik (Read-Only) -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div class="${statCardClass}">
              <div class="w-10 h-10 rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <i data-lucide="package" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-medium text-slate-500">Total Produk</div>
                <div id="metric-total-count" class="font-mono text-lg sm:text-xl font-bold text-slate-900">${totalCount}</div>
              </div>
            </div>

            <div class="${statCardClass}">
              <div class="w-10 h-10 rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <i data-lucide="store" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-medium text-slate-500">Etalase Toko Online</div>
                <div id="metric-active-count" class="font-mono text-lg sm:text-xl font-bold text-[var(--color-primary)]">${activeCount}</div>
              </div>
            </div>

            <div class="${statCardClass}">
              <div class="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <i data-lucide="monitor" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-medium text-slate-500">POS Only</div>
                <div id="metric-pos-only-count" class="font-mono text-lg sm:text-xl font-bold text-sky-700">${posOnlyCount}</div>
              </div>
            </div>

            <div class="${statCardClass}">
              <div class="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <i data-lucide="pause-circle" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-medium text-slate-500">Jeda</div>
                <div id="metric-paused-count" class="font-mono text-lg sm:text-xl font-bold text-slate-700">${pausedCount}</div>
              </div>
            </div>

            <div class="${statCardClass} col-span-2 sm:col-span-1">
              <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <i data-lucide="file-text" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-medium text-slate-500">Draf</div>
                <div id="metric-draft-count" class="font-mono text-lg sm:text-xl font-bold text-amber-600">${draftCount}</div>
              </div>
            </div>
          </div>

          <!-- Kartu Pencarian, CTA & Filter Tampilan -->
          <div class="bg-white rounded-lg border-0 shadow-none p-3.5 sm:p-4 space-y-3">
            <!-- Baris 2: Pencarian & Tombol Aksi Utama -->
            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <!-- Input Pencarian -->
              <div class="relative flex-1 min-w-[200px]">
                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                <input
                  type="text"
                  id="search-product-input"
                  value="${escapeHtml(filterState.search)}"
                  placeholder="Cari nama produk, nama POS, SKU, atau barcode..."
                  class="w-full h-9 sm:h-10 pl-9 pr-9 rounded-md border border-slate-300 text-sm text-slate-900 placeholder:text-sm placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none bg-white transition"
                />
                ${filterState.search ? `
                  <button type="button" id="btn-clear-search" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer" title="Hapus pencarian">
                    <i data-lucide="x" class="w-4 h-4"></i>
                  </button>
                ` : ''}
              </div>

              <!-- Pengaturan Format ID, Buat Promo & Produk Baru -->
              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  id="btn-product-id-format"
                  class="w-9 h-9 sm:w-10 sm:h-10 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] shadow-none transition inline-flex items-center justify-center shrink-0 cursor-pointer"
                  title="Format ID Produk (hanya dapat diatur 1 kali)"
                  aria-label="Format ID Produk"
                >
                  <i data-lucide="settings" class="w-4 h-4"></i>
                </button>
                <button
                  type="button"
                  id="btn-create-promo"
                  class="px-3.5 h-9 sm:h-10 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] shadow-none transition inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>Buat Promo</span>
                </button>
                <button
                  type="button"
                  id="btn-add-product-main"
                  class="btn-primary-brand px-4 h-9 sm:h-10 rounded-md text-xs font-bold text-white shadow-none transition inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>Produk Baru</span>
                </button>
              </div>
            </div>

            <!-- Baris 3: Filter Tampilan -->
            <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <span class="text-xs font-medium text-slate-500 shrink-0">Filter Tampilan :</span>

              <!-- Urutkan -->
              ${renderFilterDropdown({
                filterKey: 'sort',
                triggerId: 'sort-product-select',
                selectedValue: filterState.sort,
                options: sortOptions,
                wrapperClass: 'w-[155px] sm:w-[165px] shrink-0',
                triggerClass: 'w-[155px] sm:w-[165px] shrink-0',
                popoverClass: 'left-0 min-w-[185px]'
              })}

              <!-- Filter Jenis Produk -->
              <div class="flex-1 min-w-[130px] sm:flex-initial sm:w-[150px]">
                ${renderFilterDropdown({
                  filterKey: 'product_type',
                  triggerId: 'filter-product-type-trigger',
                  selectedValue: filterState.product_type,
                  options: productTypeOptions
                })}
              </div>

              <!-- Filter Kategori -->
              <div class="flex-1 min-w-[140px] sm:flex-initial sm:w-[165px]">
                ${renderFilterDropdown({
                  filterKey: 'category_id',
                  triggerId: 'filter-category-id-trigger',
                  selectedValue: filterState.category_id,
                  options: categoryOptions
                })}
              </div>

              <!-- Filter Program -->
              <div class="flex-1 min-w-[140px] sm:flex-initial sm:w-[155px]">
                ${renderFilterDropdown({
                  filterKey: 'program',
                  triggerId: 'filter-program-trigger',
                  selectedValue: filterState.program,
                  options: programOptions
                })}
              </div>
            </div>
          </div>

          <!-- Konten Utama: Kartu Mobile (<768px) & Tabel Desktop (>=768px) -->
          ${renderProductsSectionHtml(products)}

          <!-- Ringkasan Jumlah Tampil -->
          <div class="px-1 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Menampilkan <strong class="font-mono text-slate-700">${products.length}</strong> dari <strong class="font-mono text-slate-700">${totalCount}</strong> produk</span>
          </div>

        </div>

        <!-- MODAL KONFIRMASI HAPUS -->
        <div id="modal-delete" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4">
          <div class="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <i data-lucide="trash-2" class="w-5 h-5"></i>
              </div>
              <div class="space-y-1">
                <h3 class="text-base font-bold text-slate-900">Hapus Produk Ini?</h3>
                <p class="text-xs text-slate-600 leading-relaxed" id="delete-modal-msg">
                  Apakah Anda yakin ingin menghapus produk ini? Seluruh variasi dan ulasan terkait akan ikut dihapus secara permanen.
                </p>
              </div>
            </div>
            <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button type="button" id="btn-cancel-delete" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">
                Batal
              </button>
              <button type="button" id="btn-confirm-delete" class="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-none transition cursor-pointer">
                Ya, Hapus Produk
              </button>
            </div>
          </div>
        </div>

        <!-- MODAL RE-STOK PRODUK & VARIASI -->
        <div id="modal-restock" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden flex items-center justify-center p-3 sm:p-4">
          <div class="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full max-h-[88dvh] flex flex-col overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
              <div class="min-w-0">
                <h3 class="text-sm sm:text-base font-bold text-slate-900">Atur Stok Produk</h3>
                <p id="restock-modal-product-name" class="text-xs text-slate-500 truncate mt-0.5"></p>
              </div>
              <button type="button" id="btn-close-restock-x" aria-label="Tutup" class="w-7 h-7 rounded-md text-base leading-none font-semibold text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 flex items-center justify-center" title="Tutup">
                &times;
              </button>
            </div>

            <div id="restock-modal-body" class="px-5 py-4 overflow-y-auto space-y-3 flex-1"></div>

            <div class="px-5 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5 shrink-0">
              <button type="button" id="btn-cancel-restock" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">
                Batal
              </button>
              <button type="button" id="btn-confirm-restock" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">
                Perbarui Stok
              </button>
            </div>
          </div>
        </div>

        <!-- MODAL RINGAN PENGATURAN TERJUAL / RATING -->
        <div id="modal-metric-edit" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden flex items-center justify-center p-3 sm:p-4">
          <div class="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 id="metric-modal-title" class="text-sm sm:text-base font-bold text-slate-900">Atur Metrik</h3>
                <p id="metric-modal-product-name" class="text-xs text-slate-500 truncate mt-0.5"></p>
              </div>
              <button type="button" id="btn-close-metric-x" aria-label="Tutup" class="w-7 h-7 rounded-md text-base leading-none font-semibold text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 flex items-center justify-center" title="Tutup">
                &times;
              </button>
            </div>

            <div id="metric-modal-body" class="px-5 py-4 space-y-3"></div>

            <div class="px-5 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5">
              <button type="button" id="btn-cancel-metric" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">
                Batal
              </button>
              <button type="button" id="btn-confirm-metric" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">
                Perbarui
              </button>
            </div>
          </div>
        </div>

        <!-- MODAL RINGAN PENGATURAN PROGRAM -->
        <div id="modal-program-edit" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden flex items-center justify-center p-3 sm:p-4">
          <div class="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 id="program-modal-title" class="text-sm sm:text-base font-bold text-slate-900">Atur Program</h3>
                <p id="program-modal-product-name" class="text-xs text-slate-500 truncate mt-0.5"></p>
              </div>
              <button type="button" id="btn-close-program-x" aria-label="Tutup" class="w-7 h-7 rounded-md text-base leading-none font-semibold text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 flex items-center justify-center" title="Tutup">
                &times;
              </button>
            </div>

            <div id="program-modal-body" class="px-5 py-4 space-y-3"></div>

            <div id="program-modal-footer" class="px-5 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5"></div>
          </div>
        </div>

        <!-- MODAL PENGATURAN FORMAT ID PRODUK (1X SEUMUR HIDUP PER AKUN) -->
        <div id="modal-product-id-format" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[90] hidden flex items-center justify-center p-4">
          <div class="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 class="text-sm sm:text-base font-bold text-slate-900">Format ID Produk</h3>
                <p class="text-xs text-slate-500 mt-0.5">Atur standar penomoran ID produk toko Anda.</p>
              </div>
              <button type="button" id="btn-close-pid-format-x" aria-label="Tutup" class="w-7 h-7 rounded-md text-base leading-none font-semibold text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 flex items-center justify-center" title="Tutup">
                &times;
              </button>
            </div>
            <div id="pid-format-modal-body" class="px-5 py-4 space-y-3"></div>
            <div id="pid-format-modal-footer" class="px-5 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5"></div>
          </div>
        </div>
      `;

      if (window.lucide) window.lucide.createIcons();
      bindListEvents();

      if (isSearchFocused) {
        const searchInp = document.getElementById('search-product-input');
        if (searchInp) {
          searchInp.focus();
          try {
            searchInp.setSelectionRange(cursorStart, cursorEnd);
          } catch (e) { }
        }
      }
    } catch (fatalErr) {
      console.error('[ProductList] Gagal merender daftar produk:', fatalErr);
      container.innerHTML = `
        <div class="w-full max-w-none px-2 sm:px-0 py-4">
          <div class="bg-white rounded-lg border-0 shadow-none p-6 text-center space-y-3">
            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-lg flex items-center justify-center mx-auto">
              <i data-lucide="alert-triangle" class="w-6 h-6"></i>
            </div>
            <h3 class="font-bold text-slate-900 text-sm">Gagal Menampilkan Daftar Produk</h3>
            <p class="text-xs text-slate-500">${escapeHtml(fatalErr.message || 'Terjadi gangguan saat memuat data produk.')}</p>
            <div class="pt-1">
              <button type="button" id="btn-retry-list" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">
                Muat Ulang
              </button>
            </div>
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      const btnRetry = document.getElementById('btn-retry-list');
      if (btnRetry) {
        btnRetry.addEventListener('click', () => renderList());
      }
    }
  }

  function bindListEvents() {
    const appObj = getAppController();
    bindGlobalFilterDropdownListeners();

    const btnAddMain = document.getElementById('btn-add-product-main');
    if (btnAddMain) {
      btnAddMain.addEventListener('click', () => {
        if (appObj && typeof appObj.navigate === 'function') {
          appObj.navigate('create');
        }
      });
    }

    const btnEmptyAdd = document.getElementById('btn-empty-add-product');
    if (btnEmptyAdd) {
      btnEmptyAdd.addEventListener('click', () => {
        if (appObj && typeof appObj.navigate === 'function') {
          appObj.navigate('create');
        }
      });
    }

    const searchInput = document.getElementById('search-product-input');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        filterState.search = e.target.value;
        renderList();
      });
    }

    const btnClearSearch = document.getElementById('btn-clear-search');
    if (btnClearSearch) {
      btnClearSearch.addEventListener('click', () => {
        filterState.search = '';
        renderList();
      });
    }

    // Custom Dropdown Filter Popover
    document.querySelectorAll('.pl-select-trigger').forEach(trigger => {
      trigger.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = trigger.closest('.pl-custom-select');
        if (!wrapper) return;
        const popover = wrapper.querySelector('.pl-select-popover');
        const chevron = trigger.querySelector('.pl-select-chevron');
        const wasOpen = popover && !popover.classList.contains('hidden');

        closeAllFilterDropdowns();

        if (popover && !wasOpen) {
          popover.classList.remove('hidden');
          trigger.setAttribute('aria-expanded', 'true');
          if (chevron) chevron.classList.add('rotate-180');
        }
      });
    });

    document.querySelectorAll('.pl-select-option').forEach(optBtn => {
      optBtn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = optBtn.closest('.pl-custom-select');
        if (!wrapper) return;
        const filterKey = wrapper.getAttribute('data-filter-key');
        const nextVal = optBtn.getAttribute('data-value') || 'all';
        closeAllFilterDropdowns();
        if (filterKey && Object.prototype.hasOwnProperty.call(filterState, filterKey)) {
          filterState[filterKey] = nextVal;
          renderList();
        }
      });
    });

    const btnResetFilter = document.getElementById('btn-reset-filter');
    if (btnResetFilter) {
      btnResetFilter.addEventListener('click', () => {
        filterState = { search: '', product_type: 'all', category_id: 'all', program: 'all', status: 'all', sort: 'created_desc' };
        renderList();
      });
    }

    // Pembaruan & sinkronisasi Custom Dropdown Status (kartu mobile & tabel desktop)
    function updateProductStatusInDb(id, nextStatusKey) {
      const targetMeta = getStatusMetaByKey(nextStatusKey);
      const fullProd = (window.DB && typeof DB.getProductById === 'function') ? DB.getProductById(id) : null;
      if (!fullProd) return false;

      if (typeof DB.updateProduct === 'function') {
        const flatFinishings = flattenFinishingsObj(fullProd.finishings);

        DB.updateProduct(
          id,
          {
            ...fullProd,
            status: targetMeta.statusValue,
            is_active: targetMeta.isActiveValue,
            pos_visible: targetMeta.posVisibleValue
          },
          Array.isArray(fullProd.materials) ? fullProd.materials : [],
          flatFinishings
        );
        return true;
      }

      return false;
    }

    function syncStatusDropdownDom(id, nextStatusKey) {
      const meta = getStatusMetaByKey(nextStatusKey);
      const closedLabel = meta.triggerLabel || meta.label;

      document.querySelectorAll(`.pl-status-select[data-id="${id}"]`).forEach(wrapper => {
        wrapper.setAttribute('data-status-key', meta.key);
        const trig = wrapper.querySelector('.pl-status-trigger');
        if (trig) {
          trig.title = meta.label;
          trig.className = `${STATUS_TRIGGER_LAYOUT_CLASS} ${meta.triggerClass}`;
        }
        const dot = wrapper.querySelector('.pl-status-dot');
        if (dot) {
          dot.className = `pl-status-dot w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`;
        }
        const labelEl = wrapper.querySelector('.pl-status-label');
        if (labelEl) {
          labelEl.textContent = closedLabel;
        }
        wrapper.querySelectorAll('.pl-status-option').forEach(optBtn => {
          const optKey = optBtn.getAttribute('data-value');
          const optMeta = getStatusMetaByKey(optKey);
          const isSelected = optKey === meta.key;
          optBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          optBtn.className = `pl-status-option w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs text-left transition cursor-pointer ${isSelected ? optMeta.optionActiveClass : 'text-slate-700 hover:bg-slate-100/70 font-normal'}`;
          const oldCheck = optBtn.querySelector('.bi-check2');
          if (oldCheck) oldCheck.remove();
          if (isSelected) {
            const checkEl = document.createElement('i');
            checkEl.className = 'bi bi-check2 text-sm font-bold shrink-0';
            optBtn.appendChild(checkEl);
          }
        });
      });

      const allProds = DB.getProducts() || [];
      const totalCnt = allProds.length;
      const activeCnt = allProds.filter(p => p && p.status !== 'draft' && p.status !== 'paused' && p.is_active === true).length;
      const posOnlyCnt = allProds.filter(p => p && p.status !== 'draft' && p.status !== 'paused' && p.is_active === false && p.pos_visible !== false).length;
      const pausedCnt = allProds.filter(p => p && p.status === 'paused').length;
      const draftCnt = allProds.filter(p => p && p.status === 'draft').length;

      const metricTotal = document.getElementById('metric-total-count');
      if (metricTotal) metricTotal.textContent = String(totalCnt);
      const metricActive = document.getElementById('metric-active-count');
      if (metricActive) metricActive.textContent = String(activeCnt);
      const metricPosOnly = document.getElementById('metric-pos-only-count');
      if (metricPosOnly) metricPosOnly.textContent = String(posOnlyCnt);
      const metricPaused = document.getElementById('metric-paused-count');
      if (metricPaused) metricPaused.textContent = String(pausedCnt);
      const metricDraft = document.getElementById('metric-draft-count');
      if (metricDraft) metricDraft.textContent = String(draftCnt);
    }

    document.querySelectorAll('.pl-status-trigger').forEach(trigger => {
      trigger.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = trigger.closest('.pl-status-select');
        if (!wrapper) return;
        const popover = wrapper.querySelector('.pl-status-popover');
        const chevron = trigger.querySelector('.pl-status-chevron');
        const wasOpen = popover && !popover.classList.contains('hidden');

        closeAllFilterDropdowns();

        if (popover && !wasOpen) {
          popover.classList.remove('hidden');
          trigger.setAttribute('aria-expanded', 'true');
          if (chevron) chevron.classList.add('rotate-180');

          // Posisikan secara fixed relatif terhadap viewport agar tidak terpotong overflow tabel
          const rect = trigger.getBoundingClientRect();
          popover.style.minWidth = `${Math.max(rect.width, 148)}px`;
          const popRect = popover.getBoundingClientRect();
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const vw = window.innerWidth || document.documentElement.clientWidth;

          let topPos = rect.bottom + 4;
          if (vh - rect.bottom < popRect.height + 12 && rect.top > popRect.height + 12) {
            topPos = rect.top - popRect.height - 4;
          }
          const leftPos = Math.min(Math.max(8, rect.left), Math.max(8, vw - popRect.width - 8));

          popover.style.top = `${Math.max(8, topPos)}px`;
          popover.style.left = `${leftPos}px`;
        }
      });
    });

    document.querySelectorAll('.pl-status-option').forEach(optBtn => {
      optBtn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = optBtn.closest('.pl-status-select');
        if (!wrapper) return;
        const id = wrapper.getAttribute('data-id');
        const nextStatusKey = optBtn.getAttribute('data-value');
        const currentKey = wrapper.getAttribute('data-status-key');

        closeAllFilterDropdowns();
        if (!id || !nextStatusKey || nextStatusKey === currentKey) return;

        try {
          if (nextStatusKey === 'both' || nextStatusKey === 'store_only' || nextStatusKey === 'active') {
            const fullProd = (window.DB && typeof DB.getProductById === 'function') ? DB.getProductById(id) : null;
            const activationCheck = checkStorefrontActivationRequirements(fullProd);
            if (!activationCheck.isComplete) {
              syncStatusDropdownDom(id, currentKey);
              if (appObj && typeof appObj.showToast === 'function') {
                appObj.showToast('Lengkapi data etalase terlebih dahulu.', 'warning');
              }
              try {
                if (typeof sessionStorage !== 'undefined') {
                  sessionStorage.setItem('sc_pending_force_storefront_id', String(id));
                }
              } catch (_) {}
              if (window.ProductForm && typeof window.ProductForm.setPendingEditForceStorefront === 'function') {
                window.ProductForm.setPendingEditForceStorefront(id);
              }
              if (appObj && typeof appObj.navigate === 'function') {
                appObj.navigate('edit', id);
              } else if (window.ProductForm && typeof window.ProductForm.loadProductForEdit === 'function') {
                window.ProductForm.loadProductForEdit(id, { forceEnableStorefront: true });
              }
              return;
            }
          }

          const updated = updateProductStatusInDb(id, nextStatusKey);
          if (updated) {
            if (appObj && typeof appObj.showToast === 'function') {
              const toastMap = {
                both: 'Status produk diubah menjadi Aktif Keduanya (POS & Etalase).',
                pos_only: 'Status produk diubah menjadi POS Only.',
                store_only: 'Status produk diubah menjadi Etalase Only.',
                paused: 'Status produk diubah menjadi Jeda.',
                draft: 'Produk disimpan sebagai Draf.'
              };
              appObj.showToast(toastMap[nextStatusKey] || 'Status produk diperbarui.', 'info');
            }

            if (filterState.status !== 'all') {
              renderList();
            } else {
              syncStatusDropdownDom(id, nextStatusKey);
            }
          }
        } catch (statusErr) {
          console.error('[ProductList] Gagal mengubah status produk:', statusErr);
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast('Gagal mengubah status produk.', 'error');
          }
        }
      });
    });

    // Catatan: klik tombol .btn-edit-product ditangani oleh delegasi global di js/admin-app.js
    // agar tidak terjadi pemanggilan ganda navigate('edit', id).
    // Tutup dropdown aksi saat tombol Edit di dalam popover diklik (tetap biarkan event bubble ke admin-app.js).
    document.querySelectorAll('.pl-action-popover .btn-edit-product').forEach(btn => {
      btn.addEventListener('click', () => {
        closeAllFilterDropdowns();
      });
    });

    // Dropdown Aksi Baris Desktop
    document.querySelectorAll('.pl-action-trigger').forEach(trigger => {
      trigger.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = trigger.closest('.pl-action-select');
        if (!wrapper) return;
        const popover = wrapper.querySelector('.pl-action-popover');
        const chevron = trigger.querySelector('.pl-action-chevron');
        const wasOpen = popover && !popover.classList.contains('hidden');

        closeAllFilterDropdowns();

        if (popover && !wasOpen) {
          popover.classList.remove('hidden');
          trigger.setAttribute('aria-expanded', 'true');
          if (chevron) {
            chevron.classList.remove('bi-chevron-down');
            chevron.classList.add('bi-chevron-up');
          }

          const rect = trigger.getBoundingClientRect();
          const popRect = popover.getBoundingClientRect();
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const vw = window.innerWidth || document.documentElement.clientWidth;

          let topPos = rect.bottom + 4;
          if (vh - rect.bottom < popRect.height + 12 && rect.top > popRect.height + 12) {
            topPos = rect.top - popRect.height - 4;
          }
          const leftPos = Math.min(Math.max(8, rect.right - popRect.width), Math.max(8, vw - popRect.width - 8));

          popover.style.top = `${Math.max(8, topPos)}px`;
          popover.style.left = `${leftPos}px`;
        }
      });
    });

    document.querySelectorAll('.btn-preview-product-dummy').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        closeAllFilterDropdowns();
        if (appObj && typeof appObj.showToast === 'function') {
          appObj.showToast('Pratinjau produk (segera tersedia).', 'info');
        }
      });
    });

    document.querySelectorAll('.btn-share-product-dummy').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        closeAllFilterDropdowns();
        if (appObj && typeof appObj.showToast === 'function') {
          appObj.showToast('Bagikan produk (segera tersedia).', 'info');
        }
      });
    });

    function copyTextToClipboard(text) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
      }
      return fallbackCopyText(text);
    }

    function fallbackCopyText(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        return Promise.resolve();
      } catch (e) {
        return Promise.reject(e);
      }
    }

    document.querySelectorAll('.btn-share-product').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (!id) return;

        let shareUrl = `product.html?id=${encodeURIComponent(id)}`;
        if (typeof window !== 'undefined' && window.location) {
          if (window.location.origin && window.location.origin !== 'null') {
            shareUrl = `${window.location.origin}/product.html?id=${encodeURIComponent(id)}`;
          } else {
            try {
              shareUrl = new URL(shareUrl, window.location.href).href;
            } catch (err) { }
          }
        }

        copyTextToClipboard(shareUrl).then(() => {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast('Tautan produk berhasil disalin', 'success');
          }
        }).catch(() => {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast('Gagal menyalin tautan produk.', 'error');
          }
        });
      });
    });

    document.querySelectorAll('.btn-delete-product').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        closeAllFilterDropdowns();
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name') || 'produk ini';
        productToDelete = id;

        const modal = document.getElementById('modal-delete');
        const msg = document.getElementById('delete-modal-msg');
        if (msg) {
          msg.textContent = `Apakah Anda yakin ingin menghapus "${name}"? Seluruh variasi dan ulasan terkait akan ikut dihapus secara permanen.`;
        }
        if (modal) modal.classList.remove('hidden');
      });
    });

    const btnCancelDelete = document.getElementById('btn-cancel-delete');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');
    const modalDelete = document.getElementById('modal-delete');

    if (btnCancelDelete && modalDelete) {
      btnCancelDelete.addEventListener('click', () => {
        modalDelete.classList.add('hidden');
        productToDelete = null;
      });
    }

    if (modalDelete) {
      modalDelete.addEventListener('click', e => {
        if (e.target === modalDelete) {
          modalDelete.classList.add('hidden');
          productToDelete = null;
        }
      });
    }

    if (btnConfirmDelete && modalDelete) {
      btnConfirmDelete.addEventListener('click', () => {
        if (productToDelete) {
          DB.deleteProduct(productToDelete);
          modalDelete.classList.add('hidden');
          productToDelete = null;
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast('Produk berhasil dihapus.', 'success');
          }
          renderList();
        }
      });
    }

    // Modal Re-Stok Produk & Variasi
    const modalRestock = document.getElementById('modal-restock');
    const restockTitleEl = document.getElementById('restock-modal-product-name');
    const restockBodyEl = document.getElementById('restock-modal-body');
    const btnCloseRestockX = document.getElementById('btn-close-restock-x');
    const btnCancelRestock = document.getElementById('btn-cancel-restock');
    const btnConfirmRestock = document.getElementById('btn-confirm-restock');

    function closeRestockModal() {
      if (modalRestock) modalRestock.classList.add('hidden');
      restockProductId = null;
    }

    function resolveInitialOptionStock(opt, tierKey, fullProd) {
      const tierMode = fullProd?.stock_mode_tiers?.[tierKey] || '';
      if (opt && opt.stock !== undefined) {
        const isUnlim = opt.stock === null || opt.is_unlimited_stock === true || String(opt.stock || '').trim().toLowerCase() === 'unlimited';
        if (isUnlim) return { isUnlimited: true, value: '' };
        const parsed = parseInt(opt.stock, 10);
        return { isUnlimited: false, value: !isNaN(parsed) && parsed >= 0 ? String(parsed) : '0' };
      }
      if (tierMode === 'unlimited' || fullProd?.is_unlimited_stock || fullProd?.stock === null) {
        return { isUnlimited: true, value: '' };
      }
      const fallbackVal = typeof fullProd?.stock === 'number' && !isNaN(fullProd.stock) ? Math.max(0, Math.round(fullProd.stock)) : 0;
      return { isUnlimited: false, value: String(fallbackVal) };
    }

    function buildVariationGroupsForRestock(fullProd) {
      const labels = fullProd?.variation_labels || {};
      const materials = Array.isArray(fullProd?.materials) ? fullProd.materials : [];
      const fins = fullProd?.finishings && typeof fullProd.finishings === 'object' && !Array.isArray(fullProd.finishings)
        ? fullProd.finishings
        : { main: [], extra_1: [], extra_2: [], extra_3: [] };

      const groups = [];
      if (materials.length > 0) {
        groups.push({
          tierKey: 'tier1',
          groupLabel: String(labels.label_tier_1 || '').trim() || 'Variasi 1',
          options: materials
        });
      }
      if (Array.isArray(fins.main) && fins.main.length > 0) {
        groups.push({
          tierKey: 'main',
          groupLabel: String(labels.label_tier_2 || '').trim() || 'Variasi 2',
          options: fins.main
        });
      }
      if (Array.isArray(fins.extra_1) && fins.extra_1.length > 0) {
        groups.push({
          tierKey: 'extra_1',
          groupLabel: String(labels.label_extra_1 || '').trim() || 'Variasi 3',
          options: fins.extra_1
        });
      }
      if (Array.isArray(fins.extra_2) && fins.extra_2.length > 0) {
        groups.push({
          tierKey: 'extra_2',
          groupLabel: String(labels.label_extra_2 || '').trim() || 'Variasi 4',
          options: fins.extra_2
        });
      }
      if (Array.isArray(fins.extra_3) && fins.extra_3.length > 0) {
        groups.push({
          tierKey: 'extra_3',
          groupLabel: String(labels.label_extra_3 || '').trim() || 'Variasi 5',
          options: fins.extra_3
        });
      }
      return groups;
    }

    function renderUnlimitedPillToggleHtml(checkboxId, checkboxClass, isUnlimited, dataAttrs = '') {
      const pillClass = isUnlimited
        ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]'
        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50';
      return `
        <label class="restock-unlimited-pill h-8 sm:h-9 px-2.5 rounded-md border text-[11px] font-semibold inline-flex items-center justify-center cursor-pointer select-none transition shrink-0 ${pillClass}">
          <input type="checkbox" ${checkboxId ? `id="${checkboxId}"` : ''} class="${checkboxClass} sr-only" ${dataAttrs} ${isUnlimited ? 'checked' : ''} />
          <span>Unlimited</span>
        </label>
      `;
    }

    function syncRestockRowUi(checkboxEl) {
      if (!checkboxEl) return;
      const isChecked = checkboxEl.checked;
      const row = checkboxEl.closest('.restock-option-row');
      if (row) {
        const numInput = row.querySelector('input[type="number"]');
        if (numInput) {
          numInput.disabled = isChecked;
          numInput.placeholder = isChecked ? 'Unlimited' : '0';
          if (isChecked) {
            numInput.classList.add('bg-slate-100', 'text-slate-400');
          } else {
            numInput.classList.remove('bg-slate-100', 'text-slate-400');
            if (numInput.value === '') numInput.value = '0';
          }
        }
      }
      const pill = checkboxEl.closest('.restock-unlimited-pill');
      if (pill) {
        pill.className = `restock-unlimited-pill h-8 sm:h-9 px-2.5 rounded-md border text-[11px] font-semibold inline-flex items-center justify-center cursor-pointer select-none transition shrink-0 ${
          isChecked
            ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]'
            : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
        }`;
      }
    }

    function openRestockModal(id) {
      if (!modalRestock || !restockBodyEl || !window.DB || typeof DB.getProductById !== 'function') return;
      const fullProd = DB.getProductById(id);
      if (!fullProd) return;

      restockProductId = id;
      if (restockTitleEl) {
        restockTitleEl.textContent = String(fullProd.name || 'Produk Tanpa Nama');
        restockTitleEl.setAttribute('title', String(fullProd.name || ''));
      }

      const groups = buildVariationGroupsForRestock(fullProd);
      const hasVariations = fullProd.has_variants === true || (fullProd.has_variants !== false && (groups.length > 1 || (groups[0] && groups[0].options.length > 1)));

      if (!hasVariations) {
        const isSingleUnlimited = Boolean(fullProd.is_unlimited_stock || fullProd.stock === null || fullProd.stock_mode_tiers?.tier1 === 'unlimited');
        const singleVal = isSingleUnlimited ? '' : String(typeof fullProd.stock === 'number' && !isNaN(fullProd.stock) ? Math.max(0, Math.round(fullProd.stock)) : 0);

        restockBodyEl.innerHTML = `
          <div class="restock-option-row bg-slate-50/70 rounded-lg border border-slate-200 p-3.5 space-y-2.5">
            <label for="restock-single-input" class="block text-xs font-semibold text-slate-700">Jumlah Stok Produk</label>
            <div class="flex items-center gap-2">
              <input
                type="number"
                id="restock-single-input"
                min="0"
                step="1"
                value="${escapeHtml(singleVal)}"
                placeholder="${isSingleUnlimited ? 'Unlimited' : '0'}"
                ${isSingleUnlimited ? 'disabled' : ''}
                class="flex-1 h-9 px-3 rounded-md border border-slate-300 font-mono text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition ${isSingleUnlimited ? 'bg-slate-100 text-slate-400' : 'bg-white'}"
              />
              ${renderUnlimitedPillToggleHtml('restock-single-unlimited', 'restock-single-unlimited-cb', isSingleUnlimited)}
            </div>
            <p class="text-[11px] text-slate-500">Aktifkan <strong>Unlimited</strong> bila stok produk tidak dibatasi.</p>
          </div>
        `;
      } else {
        restockBodyEl.innerHTML = groups.map(grp => `
          <div class="bg-slate-50/70 rounded-lg border border-slate-200 p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-800">${escapeHtml(grp.groupLabel)}</span>
              <span class="text-[10px] font-mono font-medium text-slate-500">${grp.options.length} opsi</span>
            </div>
            <div class="space-y-1.5">
              ${grp.options.map((opt, idx) => {
                const init = resolveInitialOptionStock(opt, grp.tierKey, fullProd);
                return `
                  <div class="restock-option-row flex items-center justify-between gap-2 bg-white rounded-md border border-slate-200 px-2.5 py-1.5">
                    <span class="text-xs text-slate-700 truncate flex-1 min-w-0" title="${escapeHtml(opt.name || '')}">${escapeHtml(opt.name || `Opsi ${idx + 1}`)}</span>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        data-tier="${escapeHtml(grp.tierKey)}"
                        data-index="${idx}"
                        value="${escapeHtml(init.value)}"
                        placeholder="${init.isUnlimited ? 'Unlimited' : '0'}"
                        ${init.isUnlimited ? 'disabled' : ''}
                        class="restock-var-input w-20 sm:w-24 h-8 sm:h-9 px-2.5 rounded-md border border-slate-300 font-mono text-xs text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition ${init.isUnlimited ? 'bg-slate-100 text-slate-400' : 'bg-white'}"
                      />
                      ${renderUnlimitedPillToggleHtml('', 'restock-var-unlimited-cb', init.isUnlimited, `data-tier="${escapeHtml(grp.tierKey)}" data-index="${idx}"`)}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `).join('');
      }

      restockBodyEl.querySelectorAll('.restock-single-unlimited-cb, .restock-var-unlimited-cb').forEach(cb => {
        cb.addEventListener('change', () => syncRestockRowUi(cb));
      });

      modalRestock.classList.remove('hidden');
    }

    function saveRestockModal() {
      if (!restockProductId || !window.DB || typeof DB.getProductById !== 'function' || typeof DB.updateProduct !== 'function') return;
      const fullProd = DB.getProductById(restockProductId);
      if (!fullProd) return;

      const materials = Array.isArray(fullProd.materials) ? fullProd.materials.map(m => ({ ...m })) : [];
      const finsObj = fullProd.finishings && typeof fullProd.finishings === 'object' && !Array.isArray(fullProd.finishings)
        ? {
            main: Array.isArray(fullProd.finishings.main) ? fullProd.finishings.main.map(f => ({ ...f })) : [],
            extra_1: Array.isArray(fullProd.finishings.extra_1) ? fullProd.finishings.extra_1.map(f => ({ ...f })) : [],
            extra_2: Array.isArray(fullProd.finishings.extra_2) ? fullProd.finishings.extra_2.map(f => ({ ...f })) : [],
            extra_3: Array.isArray(fullProd.finishings.extra_3) ? fullProd.finishings.extra_3.map(f => ({ ...f })) : []
          }
        : { main: [], extra_1: [], extra_2: [], extra_3: [] };

      const singleCb = document.getElementById('restock-single-unlimited-cb') || restockBodyEl.querySelector('.restock-single-unlimited-cb');
      const singleInput = document.getElementById('restock-single-input');
      const nextStockModeTiers = { ...(fullProd.stock_mode_tiers || {}) };

      if (singleInput && singleCb) {
        const isUnlimited = Boolean(singleCb.checked);
        const parsedStock = isUnlimited ? null : Math.max(0, parseInt(singleInput.value || '0', 10) || 0);
        nextStockModeTiers.tier1 = isUnlimited ? 'unlimited' : 'manual';

        DB.updateProduct(
          restockProductId,
          {
            ...fullProd,
            is_unlimited_stock: isUnlimited,
            stock: parsedStock,
            stock_mode_tiers: nextStockModeTiers
          },
          materials,
          flattenFinishingsObj(finsObj)
        );
      } else {
        const tierMap = {
          tier1: materials,
          main: finsObj.main,
          extra_1: finsObj.extra_1,
          extra_2: finsObj.extra_2,
          extra_3: finsObj.extra_3
        };

        restockBodyEl.querySelectorAll('.restock-var-input').forEach(inp => {
          const tierKey = inp.getAttribute('data-tier');
          const idx = parseInt(inp.getAttribute('data-index'), 10);
          const list = tierMap[tierKey];
          if (!Array.isArray(list) || isNaN(idx) || !list[idx]) return;

          const cb = restockBodyEl.querySelector(`.restock-var-unlimited-cb[data-tier="${tierKey}"][data-index="${idx}"]`);
          const isUnlim = Boolean(cb && cb.checked);
          const val = isUnlim ? null : Math.max(0, parseInt(inp.value || '0', 10) || 0);
          list[idx].stock = val;
          list[idx].is_unlimited_stock = isUnlim;
        });

        Object.keys(tierMap).forEach(tKey => {
          const arr = tierMap[tKey];
          if (Array.isArray(arr) && arr.length > 0) {
            const allUnlim = arr.every(item => item.stock === null);
            nextStockModeTiers[tKey] = allUnlim ? 'unlimited' : 'manual';
          }
        });

        const primaryArr = materials.length > 0 ? materials : flattenFinishingsObj(finsObj);
        const allPrimaryUnlim = primaryArr.length > 0 && primaryArr.every(item => item.stock === null);
        const primarySum = primaryArr
          .filter(item => typeof item.stock === 'number' && !isNaN(item.stock))
          .reduce((acc, item) => acc + item.stock, 0);

        DB.updateProduct(
          restockProductId,
          {
            ...fullProd,
            has_variants: true,
            is_unlimited_stock: allPrimaryUnlim,
            stock: allPrimaryUnlim ? null : primarySum,
            stock_mode_tiers: nextStockModeTiers
          },
          materials,
          flattenFinishingsObj(finsObj)
        );
      }

      closeRestockModal();
      if (appObj && typeof appObj.showToast === 'function') {
        appObj.showToast('Stok produk berhasil diperbarui.', 'success');
      }
      renderList();
    }

    document.querySelectorAll('.btn-open-restock').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (id) openRestockModal(id);
      });
    });

    if (btnCloseRestockX) {
      btnCloseRestockX.addEventListener('click', closeRestockModal);
    }
    if (btnCancelRestock) {
      btnCancelRestock.addEventListener('click', closeRestockModal);
    }
    if (modalRestock) {
      modalRestock.addEventListener('click', e => {
        if (e.target === modalRestock) closeRestockModal();
      });
    }
    if (btnConfirmRestock) {
      btnConfirmRestock.addEventListener('click', saveRestockModal);
    }

    // Expandable Row / Card (Accordion 1 Baris Terbuka), Metrik Ringan, Ulasan & Program Aktif
    function toggleExpandProduct(id) {
      if (!id) return;
      const key = String(id);
      const willExpand = !expandedProductIds.has(key);

      expandedProductIds.clear();
      if (willExpand) {
        expandedProductIds.add(key);
      }

      document.querySelectorAll('.product-detail-row').forEach(row => {
        const rowId = row.getAttribute('data-detail-for');
        row.classList.toggle('hidden', !(willExpand && rowId === key));
      });
      document.querySelectorAll('.product-detail-container').forEach(box => {
        const boxId = box.getAttribute('data-detail-for');
        box.classList.toggle('hidden', !(willExpand && boxId === key));
      });
      document.querySelectorAll('.product-row-trigger').forEach(tr => {
        const trId = tr.getAttribute('data-id');
        tr.classList.toggle('bg-slate-50/60', willExpand && trId === key);
      });
    }

    document.querySelectorAll('.pl-program-badge').forEach(badge => {
      badge.addEventListener('click', e => {
        e.stopPropagation();
      });
    });

    document.querySelectorAll('.product-row-trigger, .product-card-trigger').forEach(triggerEl => {
      triggerEl.addEventListener('click', e => {
        if (e.target && typeof e.target.closest === 'function') {
          if (e.target.closest('.btn-share-product, .btn-edit-product, .btn-delete-product, .pl-status-select, .pl-action-select, .btn-open-restock, .pl-program-badge, .product-detail-panel, button, input, select, label, a')) {
            return;
          }
        }
        const id = triggerEl.getAttribute('data-id');
        toggleExpandProduct(id);
      });
    });

    // Helper simpan aman perubahan sebagian field produk via DB.updateProduct + storage sync
    function savePartialProductFields(id, patchFields, extraStorageFields = null) {
      if (!id || !window.DB || typeof DB.getProductById !== 'function' || typeof DB.updateProduct !== 'function') return false;
      const fullProd = DB.getProductById(id);
      if (!fullProd) return false;

      DB.updateProduct(
        id,
        { ...fullProd, ...patchFields },
        Array.isArray(fullProd.materials) ? fullProd.materials : [],
        flattenFinishingsObj(fullProd.finishings)
      );
      if (extraStorageFields) {
        persistExtraProductFieldsToStorage(id, extraStorageFields);
      }
      return true;
    }

    // 1. Toggle Tampil/Sembunyi Terjual & Rating (ikon mata)
    document.querySelectorAll('.btn-toggle-metric-vis').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const metric = btn.getAttribute('data-metric');
        if (!id || !metric || !window.DB || typeof DB.getProductById !== 'function') return;

        const fullProd = DB.getProductById(id);
        if (!fullProd) return;
        const meta = getProductMetricMeta(fullProd);
        const existingCfg = (fullProd.card_config && typeof fullProd.card_config === 'object') ? { ...fullProd.card_config } : {};

        if (metric === 'sales') {
          const nextVis = !meta.isSalesVisible;
          existingCfg.show_sales = nextVis;
          existingCfg.show_sales_count = nextVis;
          savePartialProductFields(id, { card_config: existingCfg }, { show_sales: nextVis, show_sales_count: nextVis });
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast(nextVis ? 'Angka Terjual ditampilkan di etalase.' : 'Angka Terjual disembunyikan dari etalase.', 'info');
          }
        } else if (metric === 'rating') {
          const nextVis = !meta.isRatingVisible;
          existingCfg.show_rating = nextVis;
          savePartialProductFields(id, { card_config: existingCfg }, { show_rating: nextVis });
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast(nextVis ? 'Angka Rating ditampilkan di etalase.' : 'Angka Rating disembunyikan dari etalase.', 'info');
          }
        }

        expandedProductIds.clear();
        expandedProductIds.add(String(id));
        renderList();
      });
    });

    // 2. Link Ulasan -> Menu Ulasan dengan filter produk sementara di sessionStorage
    document.querySelectorAll('.btn-open-product-reviews').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (id && typeof sessionStorage !== 'undefined') {
          try {
            sessionStorage.setItem('review_filter_product_id', id);
          } catch (err) { }
        }
        if (appObj && typeof appObj.navigate === 'function') {
          appObj.navigate('reviews');
        } else {
          window.location.hash = '#reviews';
        }
      });
    });

    // 3. Instant Save ON/OFF Checkbox Program
    document.querySelectorAll('.chk-toggle-program').forEach(chk => {
      chk.addEventListener('change', e => {
        e.stopPropagation();
        const id = chk.getAttribute('data-id');
        const program = chk.getAttribute('data-program');
        const isChecked = chk.checked;
        if (!id || !program) return;

        if (program === 'monthly') {
          savePartialProductFields(
            id,
            { auto_monthly_promo: isChecked, include_in_monthly_promo: isChecked },
            { auto_monthly_promo: isChecked, include_in_monthly_promo: isChecked }
          );
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast(isChecked ? 'Promo Bulanan diaktifkan.' : 'Promo Bulanan dinonaktifkan.', 'info');
          }
        } else if (program === 'daily') {
          const fullProd = DB.getProductById(id);
          const preservedLabel = String(fullProd?.monthly_promo_label || '').trim() || 'Promo Harian';
          savePartialProductFields(
            id,
            { has_monthly_discount: isChecked, has_daily_promo: isChecked, monthly_promo_label: preservedLabel },
            { has_daily_promo: isChecked, monthly_promo_label: preservedLabel }
          );
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast(isChecked ? 'Promo Harian diaktifkan.' : 'Promo Harian dinonaktifkan.', 'info');
          }
        } else if (program === 'affiliate') {
          savePartialProductFields(id, { has_affiliate_commission: isChecked });
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast(isChecked ? 'Program Afiliasi diaktifkan.' : 'Program Afiliasi dinonaktifkan.', 'info');
          }
        }

        expandedProductIds.clear();
        expandedProductIds.add(String(id));
        renderList();
      });
    });

    // 4. Modal Ringan Pengaturan Terjual / Rating
    const modalMetric = document.getElementById('modal-metric-edit');
    const metricTitleEl = document.getElementById('metric-modal-title');
    const metricProductEl = document.getElementById('metric-modal-product-name');
    const metricBodyEl = document.getElementById('metric-modal-body');
    const btnCloseMetricX = document.getElementById('btn-close-metric-x');
    const btnCancelMetric = document.getElementById('btn-cancel-metric');
    const btnConfirmMetric = document.getElementById('btn-confirm-metric');

    function closeMetricModal() {
      if (modalMetric) modalMetric.classList.add('hidden');
      metricModalState = null;
    }

    function openMetricModal(id, metric) {
      if (!modalMetric || !metricBodyEl || !window.DB || typeof DB.getProductById !== 'function') return;
      const fullProd = DB.getProductById(id);
      if (!fullProd) return;

      metricModalState = { id, metric };
      const isSales = metric === 'sales';
      const meta = getProductMetricMeta(fullProd);
      const currentSource = isSales ? meta.salesSource : meta.ratingSource;
      const currentVal = isSales ? String(meta.salesValue) : meta.ratingValue.toFixed(1);

      if (metricTitleEl) metricTitleEl.textContent = isSales ? 'Atur Jumlah Terjual' : 'Atur Nilai Rating';
      if (metricProductEl) metricProductEl.textContent = String(fullProd.name || 'Produk Tanpa Nama');

      metricBodyEl.innerHTML = `
        <div class="space-y-3">
          <div class="space-y-1.5">
            <span class="block text-xs font-semibold text-slate-700">Sumber Data</span>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" data-source="auto" class="btn-metric-source-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${currentSource === 'auto' ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                Otomatis
              </button>
              <button type="button" data-source="manual" class="btn-metric-source-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${currentSource === 'manual' ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                Manual
              </button>
            </div>
          </div>

          <div id="metric-manual-box" class="space-y-1.5 ${currentSource === 'manual' ? '' : 'hidden'}">
            <label for="metric-manual-input" class="block text-xs font-semibold text-slate-700">${isSales ? 'Jumlah Terjual Manual' : 'Nilai Rating Manual (0.0 – 5.0)'}</label>
            <input
              type="number"
              id="metric-manual-input"
              min="0"
              ${isSales ? 'step="1"' : 'max="5" step="0.1"'}
              value="${escapeHtml(currentVal)}"
              class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition"
            />
          </div>

          <p id="metric-auto-note" class="text-[11px] text-slate-500 ${currentSource === 'auto' ? '' : 'hidden'}">
            ${isSales ? 'Nilai Terjual otomatis dihitung dari transaksi produk.' : 'Nilai Rating otomatis dihitung dari ulasan pembeli.'}
          </p>
        </div>
      `;

      metricBodyEl.dataset.selectedSource = currentSource;

      metricBodyEl.querySelectorAll('.btn-metric-source-opt').forEach(srcBtn => {
        srcBtn.addEventListener('click', () => {
          const nextSrc = srcBtn.getAttribute('data-source') === 'manual' ? 'manual' : 'auto';
          metricBodyEl.dataset.selectedSource = nextSrc;

          metricBodyEl.querySelectorAll('.btn-metric-source-opt').forEach(b => {
            const isSel = b.getAttribute('data-source') === nextSrc;
            b.className = `btn-metric-source-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${isSel ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`;
          });
          const manualBox = document.getElementById('metric-manual-box');
          const autoNote = document.getElementById('metric-auto-note');
          if (manualBox) manualBox.classList.toggle('hidden', nextSrc !== 'manual');
          if (autoNote) autoNote.classList.toggle('hidden', nextSrc !== 'auto');
        });
      });

      modalMetric.classList.remove('hidden');
    }

    function saveMetricModal() {
      if (!metricModalState || !metricBodyEl || !window.DB || typeof DB.getProductById !== 'function') return;
      const { id, metric } = metricModalState;
      const fullProd = DB.getProductById(id);
      if (!fullProd) return;

      const selectedSrc = metricBodyEl.dataset.selectedSource === 'manual' ? 'manual' : 'auto';
      const inp = document.getElementById('metric-manual-input');
      const existingMetrics = (fullProd.admin_card_preview_metrics && typeof fullProd.admin_card_preview_metrics === 'object')
        ? JSON.parse(JSON.stringify(fullProd.admin_card_preview_metrics))
        : { rating: { source: null, manual_value: null }, sales: { source: null, manual_value: null } };

      if (metric === 'sales') {
        const manualVal = selectedSrc === 'manual' ? Math.max(0, parseInt(inp?.value || '0', 10) || 0) : null;
        existingMetrics.sales = { source: selectedSrc, manual_value: manualVal };
        const extra = selectedSrc === 'manual' ? { sales_count: manualVal } : null;
        savePartialProductFields(id, { admin_card_preview_metrics: existingMetrics }, extra);
      } else {
        let manualRating = selectedSrc === 'manual' ? parseFloat(inp?.value || '0') : null;
        if (selectedSrc === 'manual') {
          if (isNaN(manualRating)) manualRating = 0;
          manualRating = Math.round(Math.min(5, Math.max(0, manualRating)) * 10) / 10;
        }
        existingMetrics.rating = { source: selectedSrc, manual_value: manualRating };
        const extra = selectedSrc === 'manual' ? { rating_avg: manualRating } : null;
        savePartialProductFields(id, { admin_card_preview_metrics: existingMetrics }, extra);
      }

      closeMetricModal();
      expandedProductIds.clear();
      expandedProductIds.add(String(id));
      if (appObj && typeof appObj.showToast === 'function') {
        appObj.showToast(metric === 'sales' ? 'Pengaturan Terjual diperbarui.' : 'Pengaturan Rating diperbarui.', 'success');
      }
      renderList();
    }

    document.querySelectorAll('.btn-edit-metric').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const metric = btn.getAttribute('data-metric');
        if (id && metric) openMetricModal(id, metric);
      });
    });

    if (btnCloseMetricX) btnCloseMetricX.addEventListener('click', closeMetricModal);
    if (btnCancelMetric) btnCancelMetric.addEventListener('click', closeMetricModal);
    if (modalMetric) {
      modalMetric.addEventListener('click', e => {
        if (e.target === modalMetric) closeMetricModal();
      });
    }
    if (btnConfirmMetric) btnConfirmMetric.addEventListener('click', saveMetricModal);

    // 5. Modal Ringan Pengaturan Program (Promo Bulanan / Promo Harian / Afiliasi)
    const modalProgram = document.getElementById('modal-program-edit');
    const programTitleEl = document.getElementById('program-modal-title');
    const programProductEl = document.getElementById('program-modal-product-name');
    const programBodyEl = document.getElementById('program-modal-body');
    const programFooterEl = document.getElementById('program-modal-footer');
    const btnCloseProgramX = document.getElementById('btn-close-program-x');

    function closeProgramModal() {
      if (modalProgram) modalProgram.classList.add('hidden');
      programModalState = null;
    }

    function openProgramModal(id, program) {
      if (!modalProgram || !programBodyEl || !programFooterEl || !window.DB || typeof DB.getProductById !== 'function') return;
      const fullProd = DB.getProductById(id);
      if (!fullProd) return;

      programModalState = { id, program };
      if (programProductEl) programProductEl.textContent = String(fullProd.name || 'Produk Tanpa Nama');

      const renderUnitToggleButtons = (currentUnit) => `
        <div class="grid grid-cols-2 gap-2">
          <button type="button" data-unit="percent" class="btn-program-unit-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${currentUnit === 'percent' ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
            Persen (%)
          </button>
          <button type="button" data-unit="nominal" class="btn-program-unit-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${currentUnit === 'nominal' ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
            Nominal (Rp)
          </button>
        </div>
      `;

      if (program === 'monthly') {
        const curType = String(fullProd.monthly_discount_type || 'percent').toLowerCase() === 'percent' ? 'percent' : 'nominal';
        const curVal = fullProd.monthly_discount_value !== undefined && fullProd.monthly_discount_value !== null ? String(fullProd.monthly_discount_value) : '';
        if (programTitleEl) programTitleEl.textContent = 'Atur Promo Bulanan';

        programBodyEl.innerHTML = `
          <div class="space-y-3">
            <div class="space-y-1.5">
              <span class="block text-xs font-semibold text-slate-700">Tipe Diskon</span>
              ${renderUnitToggleButtons(curType)}
            </div>
            <div class="space-y-1.5">
              <label for="program-value-input" class="block text-xs font-semibold text-slate-700">Nilai Diskon</label>
              <input
                type="number"
                id="program-value-input"
                min="0"
                step="any"
                value="${escapeHtml(curVal)}"
                placeholder="0"
                class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition"
              />
            </div>
          </div>
        `;
        programBodyEl.dataset.selectedUnit = curType;
        programFooterEl.innerHTML = `
          <button type="button" id="btn-cancel-program" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">Batal</button>
          <button type="button" id="btn-confirm-program" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">Perbarui</button>
        `;
      } else if (program === 'daily') {
        const curLabel = String(fullProd.monthly_promo_label || '').trim() || 'Promo Harian';
        const curType = (!fullProd.discount_type || String(fullProd.discount_type).toLowerCase() === 'percent') ? 'percent' : 'nominal';
        const curVal = fullProd.discount_value !== undefined && fullProd.discount_value !== null ? String(fullProd.discount_value) : '';
        if (programTitleEl) programTitleEl.textContent = 'Atur Promo Harian';

        programBodyEl.innerHTML = `
          <div class="space-y-3">
            <div class="space-y-1.5">
              <label for="program-daily-label-input" class="block text-xs font-semibold text-slate-700">Label Teks Promo</label>
              <input
                type="text"
                id="program-daily-label-input"
                value="${escapeHtml(curLabel)}"
                placeholder="Contoh: Promo Harian"
                class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition"
              />
            </div>
            <div class="space-y-1.5">
              <span class="block text-xs font-semibold text-slate-700">Tipe Diskon</span>
              ${renderUnitToggleButtons(curType)}
            </div>
            <div class="space-y-1.5">
              <label for="program-value-input" class="block text-xs font-semibold text-slate-700">Nilai Diskon</label>
              <input
                type="number"
                id="program-value-input"
                min="0"
                step="any"
                value="${escapeHtml(curVal)}"
                placeholder="0"
                class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition"
              />
            </div>
          </div>
        `;
        programBodyEl.dataset.selectedUnit = curType;
        programFooterEl.innerHTML = `
          <button type="button" id="btn-cancel-program" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">Batal</button>
          <button type="button" id="btn-confirm-program" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">Perbarui</button>
        `;
      } else if (program === 'affiliate') {
        const isTiered = String(fullProd.affiliate_commission_mode || 'single').toLowerCase() === 'tiered';
        if (programTitleEl) programTitleEl.textContent = 'Atur Komisi Afiliasi';

        if (isTiered) {
          const tiers = Array.isArray(fullProd.affiliate_commission_tiers) ? fullProd.affiliate_commission_tiers : [];
          const tierUnit = String(fullProd.affiliate_commission_tier_unit || 'percentage').toLowerCase();
          const unitSuffix = (tierUnit === 'percentage' || tierUnit === 'percent') ? '%' : 'Rp';

          programBodyEl.innerHTML = `
            <div class="bg-slate-50/70 rounded-lg border border-slate-200 p-3.5 space-y-2">
              <div class="text-xs font-semibold text-slate-800">Mode Komisi Grosir (Bertingkat)</div>
              <p class="text-[11px] text-slate-500 leading-relaxed">
                Pengaturan skema komisi grosir dikelola lengkap melalui halaman Edit Produk.
              </p>
              ${tiers.length > 0 ? `
                <div class="space-y-1 pt-1">
                  ${tiers.slice(0, 4).map(t => `
                    <div class="flex items-center justify-between text-[11px] bg-white border border-slate-200 rounded px-2.5 py-1">
                      <span class="text-slate-600 font-mono">Min. ${escapeHtml(String(t.min_qty || 1))} pcs</span>
                      <span class="font-mono font-semibold text-slate-800">${unitSuffix === '%' ? `${escapeHtml(String(t.value || 0))}%` : formatIDR(t.value || 0)}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
          programFooterEl.innerHTML = `
            <button type="button" id="btn-cancel-program" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">Tutup</button>
            <button type="button" id="btn-goto-full-edit-affiliate" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">Atur Lengkap di Edit Produk</button>
          `;
        } else {
          const curAffUnitRaw = String(fullProd.affiliate_commission_unit || 'percentage').toLowerCase();
          const curType = (curAffUnitRaw === 'percentage' || curAffUnitRaw === 'percent') ? 'percent' : 'nominal';
          const curVal = fullProd.affiliate_commission_value !== undefined && fullProd.affiliate_commission_value !== null ? String(fullProd.affiliate_commission_value) : '';

          programBodyEl.innerHTML = `
            <div class="space-y-3">
              <div class="space-y-1.5">
                <span class="block text-xs font-semibold text-slate-700">Unit Komisi (Mode Tunggal)</span>
                ${renderUnitToggleButtons(curType)}
              </div>
              <div class="space-y-1.5">
                <label for="program-value-input" class="block text-xs font-semibold text-slate-700">Nilai Komisi</label>
                <input
                  type="number"
                  id="program-value-input"
                  min="0"
                  step="any"
                  value="${escapeHtml(curVal)}"
                  placeholder="0"
                  class="w-full h-9 px-3 rounded-md border border-slate-300 bg-white font-mono text-xs sm:text-sm text-slate-900 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition"
                />
              </div>
            </div>
          `;
          programBodyEl.dataset.selectedUnit = curType;
          programFooterEl.innerHTML = `
            <button type="button" id="btn-cancel-program" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">Batal</button>
            <button type="button" id="btn-confirm-program" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">Perbarui</button>
          `;
        }
      }

      programBodyEl.querySelectorAll('.btn-program-unit-opt').forEach(uBtn => {
        uBtn.addEventListener('click', () => {
          const nextUnit = uBtn.getAttribute('data-unit') === 'nominal' ? 'nominal' : 'percent';
          programBodyEl.dataset.selectedUnit = nextUnit;
          programBodyEl.querySelectorAll('.btn-program-unit-opt').forEach(b => {
            const isSel = b.getAttribute('data-unit') === nextUnit;
            b.className = `btn-program-unit-opt h-9 rounded-md border text-xs font-semibold transition cursor-pointer ${isSel ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`;
          });
        });
      });

      const btnCancelProg = document.getElementById('btn-cancel-program');
      if (btnCancelProg) btnCancelProg.addEventListener('click', closeProgramModal);

      const btnGotoFullEdit = document.getElementById('btn-goto-full-edit-affiliate');
      if (btnGotoFullEdit) {
        btnGotoFullEdit.addEventListener('click', () => {
          const targetId = programModalState?.id;
          closeProgramModal();
          if (targetId && appObj && typeof appObj.navigate === 'function') {
            appObj.navigate('edit', targetId);
          }
        });
      }

      const btnConfirmProg = document.getElementById('btn-confirm-program');
      if (btnConfirmProg) {
        btnConfirmProg.addEventListener('click', saveProgramModal);
      }

      modalProgram.classList.remove('hidden');
    }

    function saveProgramModal() {
      if (!programModalState || !programBodyEl || !window.DB || typeof DB.getProductById !== 'function') return;
      const { id, program } = programModalState;
      const selectedUnit = programBodyEl.dataset.selectedUnit === 'nominal' ? 'nominal' : 'percent';
      const valInp = document.getElementById('program-value-input');
      let numVal = Math.max(0, parseFloat(valInp?.value || '0') || 0);
      if (selectedUnit === 'percent' && numVal > 100) numVal = 100;

      if (program === 'monthly') {
        const mType = selectedUnit === 'percent' ? 'percent' : 'idr';
        savePartialProductFields(
          id,
          { monthly_discount_type: mType, monthly_discount_value: numVal },
          { monthly_discount_type: mType, monthly_discount_value: numVal }
        );
      } else if (program === 'daily') {
        const lblInp = document.getElementById('program-daily-label-input');
        const nextLabel = String(lblInp?.value || '').trim() || 'Promo Harian';
        const dType = selectedUnit === 'percent' ? 'percent' : 'nominal';
        savePartialProductFields(
          id,
          {
            has_monthly_discount: true,
            has_daily_promo: true,
            discount_type: dType,
            discount_value: numVal,
            monthly_promo_label: nextLabel
          },
          {
            has_daily_promo: true,
            discount_type: dType,
            discount_value: numVal,
            monthly_promo_label: nextLabel
          }
        );
      } else if (program === 'affiliate') {
        const affUnit = selectedUnit === 'percent' ? 'percentage' : 'nominal';
        savePartialProductFields(
          id,
          {
            affiliate_commission_mode: 'single',
            affiliate_commission_type: 'single',
            affiliate_commission_unit: affUnit,
            affiliate_commission_value: numVal
          }
        );
      }

      closeProgramModal();
      expandedProductIds.clear();
      expandedProductIds.add(String(id));
      if (appObj && typeof appObj.showToast === 'function') {
        appObj.showToast('Pengaturan program produk diperbarui.', 'success');
      }
      renderList();
    }

    document.querySelectorAll('.btn-edit-program').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const program = btn.getAttribute('data-program');
        if (id && program) openProgramModal(id, program);
      });
    });

    if (btnCloseProgramX) btnCloseProgramX.addEventListener('click', closeProgramModal);
    if (modalProgram) {
      modalProgram.addEventListener('click', e => {
        if (e.target === modalProgram) closeProgramModal();
      });
    }

    // Modal Format ID Produk (1x Seumur Hidup per Akun)
    const modalPidFormat = document.getElementById('modal-product-id-format');
    const pidBody = document.getElementById('pid-format-modal-body');
    const pidFooter = document.getElementById('pid-format-modal-footer');
    const btnClosePidX = document.getElementById('btn-close-pid-format-x');
    const btnOpenPidFormat = document.getElementById('btn-product-id-format');

    function closePidFormatModal() {
      if (modalPidFormat) modalPidFormat.classList.add('hidden');
    }

    function openProductIdFormatModal() {
      if (!modalPidFormat || !pidBody || !pidFooter || !window.DB || typeof DB.getProductIdFormat !== 'function') return;
      const fmt = DB.getProductIdFormat();

      if (fmt.locked) {
        const exampleId = DB.formatProductId(fmt.prefix, fmt.digits, fmt.next_number || 1);
        pidBody.innerHTML = `
          <div class="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-600">Status Pengaturan</span>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-700">Terkunci</span>
            </div>
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="text-slate-600">Huruf Awalan (Prefix)</span>
              <span class="font-mono font-semibold text-slate-900">${fmt.prefix ? escapeHtml(fmt.prefix) : '(Tanpa Prefix)'}</span>
            </div>
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="text-slate-600">Jumlah Digit Angka</span>
              <span class="font-mono font-semibold text-slate-900">${fmt.digits} digit</span>
            </div>
            <div class="flex items-center justify-between gap-2 text-xs pt-1 border-t border-slate-200">
              <span class="text-slate-600">Format ID Berikutnya</span>
              <span class="font-mono font-bold" style="color: var(--color-primary);">${escapeHtml(exampleId)}</span>
            </div>
          </div>
          <p class="text-[11px] text-slate-500 leading-relaxed">
            Format ID produk sudah dikunci permanen dan otomatis digunakan setiap kali menambahkan produk baru.
          </p>
        `;
        pidFooter.innerHTML = `
          <button type="button" id="btn-close-pid-format-btn" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">
            Tutup
          </button>
        `;
        const btnClose = document.getElementById('btn-close-pid-format-btn');
        if (btnClose) btnClose.addEventListener('click', closePidFormatModal);
      } else {
        const initPreview = DB.formatProductId(fmt.prefix || '', fmt.digits || 4, 1);
        pidBody.innerHTML = `
          <div class="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
            <i class="bi bi-exclamation-triangle-fill text-amber-600 shrink-0 mt-0.5"></i>
            <div>
              <strong>Perhatian:</strong> Pengaturan format ID produk <strong>hanya dapat ditentukan 1 kali saja</strong> dan tidak dapat diubah lagi setelah disimpan.
            </div>
          </div>
          <div class="space-y-1.5">
            <label for="input-pid-prefix" class="block text-xs font-semibold text-slate-700">Huruf Awalan / Prefix (Opsional)</label>
            <input type="text" id="input-pid-prefix" maxlength="12" value="${escapeHtml(fmt.prefix || '')}" placeholder="Contoh: SC-" class="w-full h-9 px-3 rounded-md border border-slate-300 text-sm font-mono text-slate-900 focus:border-[var(--color-primary)] outline-none bg-white" />
          </div>
          <div class="space-y-1.5">
            <label for="select-pid-digits" class="block text-xs font-semibold text-slate-700">Jumlah Digit Angka</label>
            <select id="select-pid-digits" class="w-full h-9 px-3 rounded-md border border-slate-300 text-sm font-medium text-slate-900 focus:border-[var(--color-primary)] outline-none bg-white cursor-pointer">
              <option value="3" ${fmt.digits === 3 ? 'selected' : ''}>3 Digit (001)</option>
              <option value="4" ${fmt.digits === 4 ? 'selected' : ''}>4 Digit (0001)</option>
              <option value="5" ${fmt.digits === 5 ? 'selected' : ''}>5 Digit (00001)</option>
              <option value="6" ${fmt.digits === 6 ? 'selected' : ''}>6 Digit (000001)</option>
            </select>
          </div>
          <div class="p-3 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <span class="text-xs text-slate-600">Contoh Pratinjau ID</span>
            <span id="pid-format-preview" class="font-mono text-sm font-bold" style="color: var(--color-primary);">${escapeHtml(initPreview)}</span>
          </div>
        `;
        pidFooter.innerHTML = `
          <button type="button" id="btn-cancel-pid-format" class="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-none transition cursor-pointer">
            Batal
          </button>
          <button type="button" id="btn-save-pid-format" class="btn-primary-brand px-4 py-2 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer">
            Simpan &amp; Kunci Format
          </button>
        `;

        const inpPrefix = document.getElementById('input-pid-prefix');
        const selDigits = document.getElementById('select-pid-digits');
        const prevEl = document.getElementById('pid-format-preview');
        const refreshPreview = () => {
          if (!prevEl) return;
          prevEl.textContent = DB.formatProductId(inpPrefix ? inpPrefix.value : '', selDigits ? selDigits.value : 4, 1);
        };
        if (inpPrefix) inpPrefix.addEventListener('input', refreshPreview);
        if (selDigits) selDigits.addEventListener('change', refreshPreview);

        const btnCancel = document.getElementById('btn-cancel-pid-format');
        if (btnCancel) btnCancel.addEventListener('click', closePidFormatModal);

        const btnSave = document.getElementById('btn-save-pid-format');
        if (btnSave) {
          btnSave.addEventListener('click', () => {
            const res = DB.lockAndApplyProductIdFormat(inpPrefix ? inpPrefix.value : '', selDigits ? selDigits.value : 4);
            if (!res || !res.ok) {
              if (appObj && typeof appObj.showToast === 'function') {
                appObj.showToast((res && res.error) || 'Format ID gagal dikunci.', 'error');
              }
              return;
            }
            closePidFormatModal();
            if (appObj && typeof appObj.showToast === 'function') {
              appObj.showToast('Format ID produk berhasil dikunci.', 'success');
            }
            renderList();
          });
        }
      }

      modalPidFormat.classList.remove('hidden');
    }

    if (btnOpenPidFormat) {
      btnOpenPidFormat.addEventListener('click', openProductIdFormatModal);
    }
    if (btnClosePidX) btnClosePidX.addEventListener('click', closePidFormatModal);
    if (modalPidFormat) {
      modalPidFormat.addEventListener('click', e => {
        if (e.target === modalPidFormat) closePidFormatModal();
      });
    }
  }

  return {
    init() {
      renderList();
    },
    render() {
      renderList();
    },
    checkStorefrontActivationRequirements
  };
})();

if (typeof window !== 'undefined') {
  window.ProductList = ProductList;
}

