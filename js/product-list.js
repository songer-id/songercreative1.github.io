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
  let activeListTab = 'list'; // 'list' | 'settings'
  let pendingPidLockBanner = false;
  let activeSettingsAccordion = 'img_req'; // 'img_req' | 'default_img' | 'pos_catalog' | 'pid_format' | ''
  let initialSettingsSnapshot = null;
  let draftSettingsState = null;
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

  const STATUS_TRIGGER_BASE_CLASS = 'bg-white text-slate-900 border-[var(--color-primary)] hover:bg-slate-50 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)]';
  const STATUS_TRIGGER_LAYOUT_CLASS = 'pl-status-trigger h-8 px-2.5 rounded-md border text-xs font-semibold flex items-center justify-between gap-1.5 transition cursor-pointer select-none w-[130px] shrink-0 outline-none';

  const STATUS_OPTIONS_META = [
    {
      key: 'both',
      label: 'Aktif Keduanya',
      triggerLabel: 'Aktif',
      actionLabel: 'Aktifkan di POS & Etalase',
      statusValue: 'published',
      isActiveValue: true,
      posVisibleValue: true,
      dotClass: 'pl-status-active-dot',
      triggerClass: 'pl-status-active-trigger',
      optionActiveClass: 'pl-status-active-option'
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

  function getDefaultImageConfig() {
    const sets = (window.DB && typeof DB.getSettings === 'function') ? (DB.getSettings() || {}) : {};
    const mode = ['product_icon', 'image_text', 'manual_upload'].includes(sets.product_default_image_mode)
      ? sets.product_default_image_mode
      : 'product_icon';
    const url = typeof sets.product_default_image_url === 'string' ? sets.product_default_image_url.trim() : '';
    return { mode, url };
  }

  function renderDefaultThumbInner(sizeClass = 'w-14 h-14') {
    const def = getDefaultImageConfig();
    if (def.mode === 'manual_upload' && def.url) {
      return `<img src="${escapeHtml(def.url)}" alt="Default produk" class="w-full h-full object-cover" />`;
    }
    if (def.mode === 'image_text') {
      const compact = String(sizeClass).includes('w-12');
      return `
        <div class="w-full h-full flex flex-col items-center justify-center text-slate-400 p-0.5 text-center leading-none">
          <i data-lucide="image" class="${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} mb-0.5 shrink-0"></i>
          <span class="text-[7px] font-medium leading-[1.05] line-clamp-2">Gambar Belum di upload</span>
        </div>
      `;
    }
    return `<i data-lucide="package" class="w-5 h-5"></i>`;
  }

  function applyDefaultThumbFallback(imgEl) {
    const p = imgEl ? imgEl.parentElement : null;
    if (!p) return;
    p.className = `${p.getAttribute('data-size-class') || 'w-14 h-14'} rounded-md border border-slate-200 flex items-center justify-center shrink-0 bg-slate-100 text-slate-400 overflow-hidden`;
    p.innerHTML = renderDefaultThumbInner(p.getAttribute('data-size-class') || 'w-14 h-14');
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function renderProductThumbHtml(prod, name, sizeClass = 'w-14 h-14') {
    const imgsArr = Array.isArray(prod?.images) ? prod.images.filter(s => Boolean(String(s || '').trim())) : [];
    const rawImgUrl = String(prod?.image_url || '').trim();
    const imgSrc = imgsArr[0] || (rawImgUrl && rawImgUrl !== 'assets/images/logo-songer-creative.png' ? rawImgUrl : '');
    if (imgSrc) {
      return `
        <div class="${sizeClass} rounded-md border border-slate-200 overflow-hidden shrink-0 bg-slate-100" data-size-class="${escapeHtml(sizeClass)}">
          <img src="${escapeHtml(imgSrc)}" alt="${name}" class="w-full h-full object-cover" onerror="this.onerror=null; if(window.ProductList && window.ProductList.applyDefaultThumbFallback) window.ProductList.applyDefaultThumbFallback(this);" />
        </div>
      `;
    }
    return `
      <div class="${sizeClass} rounded-md border border-slate-200 flex items-center justify-center shrink-0 bg-slate-100 text-slate-400 overflow-hidden">
        ${renderDefaultThumbInner(sizeClass)}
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
    const sets = (window.DB && typeof DB.getSettings === 'function') ? (DB.getSettings() || {}) : {};
    const isImgReqBoth = sets.product_image_req_both !== 'optional';
    const rawImgUrl = String(prod.image_url || '').trim();
    const hasCoverImage = (Array.isArray(prod.images) && prod.images.some(img => Boolean(String(img || '').trim()))) ||
      Boolean(rawImgUrl && rawImgUrl !== 'assets/images/logo-songer-creative.png');
    if (isImgReqBoth && !hasCoverImage) missing.push('images');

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
          <i class="bi bi-chevron-down pl-status-chevron text-[11px] ${statusMeta.key === 'both' ? '' : 'text-[var(--color-primary)] '}shrink-0 transition-transform duration-150"></i>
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

  function openSettingsForPidLock() {
    activeListTab = 'settings';
    pendingPidLockBanner = true;
    activeSettingsAccordion = 'pid_format';
    initialSettingsSnapshot = null;
    draftSettingsState = null;
    renderList();
    setTimeout(() => {
      const pidCard = document.getElementById('card-pl-setting-pid');
      if (pidCard && typeof pidCard.scrollIntoView === 'function') {
        pidCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  }

  function buildSettingsSnapshotFromDB() {
    const sets = (window.DB && typeof DB.getSettings === 'function') ? (DB.getSettings() || {}) : {};
    const posSettings = (window.DB && typeof DB.getPosSettings === 'function')
      ? DB.getPosSettings()
      : { catalog_mode: 'synced', grouping_mode: 'by_pos_name', simple_click_mode: 'toggle' };
    const pidFmt = (window.DB && typeof DB.getProductIdFormat === 'function')
      ? DB.getProductIdFormat()
      : { locked: false, prefix: '', include_date: false, digits: 4, next_number: 1 };

    return {
      reqBoth: sets.product_image_req_both === 'optional' ? 'optional' : 'required',
      reqPosOnly: sets.product_image_req_pos_only === 'required' ? 'required' : 'optional',
      defMode: ['product_icon', 'image_text', 'manual_upload'].includes(sets.product_default_image_mode)
        ? sets.product_default_image_mode
        : 'product_icon',
      defUrl: typeof sets.product_default_image_url === 'string' ? sets.product_default_image_url : '',
      catalog_mode: posSettings.catalog_mode === 'separated' ? 'separated' : 'synced',
      grouping_mode: posSettings.grouping_mode === 'separate' ? 'separate' : 'by_pos_name',
      simple_click_mode: posSettings.simple_click_mode === 'increment' ? 'increment' : 'toggle',
      pid_prefix: String(pidFmt.prefix || '').trim(),
      pid_digits: Math.min(6, Math.max(3, parseInt(pidFmt.digits, 10) || 4)),
      pid_date_format: ['none', 'DDMMYY', 'MMYY', 'YYMMDD'].includes(pidFmt.date_format)
        ? pidFmt.date_format
        : (pidFmt.include_date ? 'DDMMYY' : 'none')
    };
  }

  function hasUnsavedSettingsChanges() {
    if (!initialSettingsSnapshot || !draftSettingsState) return false;
    const baseChanged = (
      draftSettingsState.reqBoth !== initialSettingsSnapshot.reqBoth ||
      draftSettingsState.reqPosOnly !== initialSettingsSnapshot.reqPosOnly ||
      draftSettingsState.defMode !== initialSettingsSnapshot.defMode ||
      draftSettingsState.defUrl !== initialSettingsSnapshot.defUrl ||
      draftSettingsState.catalog_mode !== initialSettingsSnapshot.catalog_mode ||
      draftSettingsState.grouping_mode !== initialSettingsSnapshot.grouping_mode ||
      draftSettingsState.simple_click_mode !== initialSettingsSnapshot.simple_click_mode
    );
    if (baseChanged) return true;
    const ordersCount = (window.DB && typeof DB.getRealTransactionsCount === 'function') ? DB.getRealTransactionsCount() : 0;
    const pidFmt = (window.DB && typeof DB.getProductIdFormat === 'function') ? DB.getProductIdFormat() : { locked: false };
    if (ordersCount === 0 && !pidFmt.locked) {
      return (
        String(draftSettingsState.pid_prefix || '').trim() !== String(initialSettingsSnapshot.pid_prefix || '').trim() ||
        Number(draftSettingsState.pid_digits || 4) !== Number(initialSettingsSnapshot.pid_digits || 4) ||
        String(draftSettingsState.pid_date_format || 'none') !== String(initialSettingsSnapshot.pid_date_format || 'none')
      );
    }
    return false;
  }

  function renderProductListSettingsHtml() {
    if (!initialSettingsSnapshot) {
      initialSettingsSnapshot = buildSettingsSnapshotFromDB();
    }
    if (!draftSettingsState) {
      draftSettingsState = { ...initialSettingsSnapshot };
    }

    const reqBoth = draftSettingsState.reqBoth;
    const reqPosOnly = draftSettingsState.reqPosOnly;
    const defMode = draftSettingsState.defMode;
    const defUrl = draftSettingsState.defUrl;
    const posSettings = {
      catalog_mode: draftSettingsState.catalog_mode,
      grouping_mode: draftSettingsState.grouping_mode,
      simple_click_mode: draftSettingsState.simple_click_mode
    };

    const ordersCount = (window.DB && typeof DB.getRealTransactionsCount === 'function') ? DB.getRealTransactionsCount() : 0;
    const pidFmt = (window.DB && typeof DB.getProductIdFormat === 'function')
      ? DB.getProductIdFormat()
      : { locked: false, prefix: '', date_format: 'none', include_date: false, digits: 4, next_number: 1 };
    const effectivePidPrefix = (ordersCount === 0 && !pidFmt.locked) ? draftSettingsState.pid_prefix : (pidFmt.prefix || '');
    const effectivePidDigits = (ordersCount === 0 && !pidFmt.locked) ? draftSettingsState.pid_digits : (pidFmt.digits || 4);
    const pidSavedDateFormat = ['none', 'DDMMYY', 'MMYY', 'YYMMDD'].includes(pidFmt.date_format)
      ? pidFmt.date_format
      : (pidFmt.include_date ? 'DDMMYY' : 'none');
    const effectivePidDateFormat = (ordersCount === 0 && !pidFmt.locked)
      ? (draftSettingsState.pid_date_format || 'none')
      : pidSavedDateFormat;
    const pidPreview = (window.DB && typeof DB.formatProductId === 'function')
      ? DB.formatProductId(effectivePidPrefix, effectivePidDigits, pidFmt.locked ? (pidFmt.next_number || 1) : 1, effectivePidDateFormat)
      : '0001';

    const pidDigitOptions = [
      { value: '3', label: '3 Digit (001)' },
      { value: '4', label: '4 Digit (0001)' },
      { value: '5', label: '5 Digit (00001)' },
      { value: '6', label: '6 Digit (000001)' }
    ];
    const pidDateOptions = [
      { value: 'none', label: 'Tanpa Tanggal' },
      { value: 'DDMMYY', label: 'DDMMYY' },
      { value: 'MMYY', label: 'MMYY' },
      { value: 'YYMMDD', label: 'YYMMDD' }
    ];

    const renderPidCustomDropdown = (idAttr, fieldKey, options, selectedVal) => {
      const curOpt = options.find(opt => String(opt.value) === String(selectedVal)) || options[0];
      return `
        <div id="${escapeHtml(idAttr)}" class="relative pl-custom-select pl-pid-custom-select w-full" data-pid-field="${escapeHtml(fieldKey)}" data-value="${escapeHtml(curOpt.value)}">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded="false"
            title="${escapeHtml(curOpt.label)}"
            class="pl-select-trigger w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-xs sm:text-sm font-normal text-slate-800 flex items-center justify-between gap-2 focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] outline-none transition cursor-pointer select-none"
          >
            <span class="pl-pid-select-label block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap truncate text-left">${escapeHtml(curOpt.label)}</span>
            <i class="bi bi-chevron-down pl-select-chevron text-xs text-slate-400 shrink-0 transition-transform duration-150"></i>
          </button>
          <div
            role="listbox"
            class="pl-select-popover hidden absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg p-1 z-50 max-h-60 overflow-y-auto"
          >
            ${options.map(opt => {
              const isSelected = String(opt.value) === String(curOpt.value);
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
    };

    const renderReqSegmented = (nameAttr, selectedVal) => {
      const opts = [
        { val: 'required', label: 'Wajib (*)' },
        { val: 'optional', label: 'Opsional' }
      ];
      return `
        <div class="inline-flex p-0.5 rounded-md bg-slate-100 border border-slate-200 w-full">
          ${opts.map(opt => {
            const active = opt.val === selectedVal;
            return `
              <label class="pl-img-req-pill flex-1 text-center py-1.5 px-2.5 rounded text-xs cursor-pointer transition select-none ${active ? 'bg-white text-[var(--color-primary)] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900 font-medium'}">
                <input type="radio" name="${nameAttr}" value="${opt.val}" ${active ? 'checked' : ''} class="sr-only" />
                <span>${escapeHtml(opt.label)}</span>
              </label>
            `;
          }).join('')}
        </div>
      `;
    };

    const renderSimplePosGroup = (fieldKey, title, opts, selectedVal) => `
      <div class="space-y-1.5">
        <div class="text-xs font-bold text-slate-800">${escapeHtml(title)}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${opts.map(opt => {
            const active = opt.value === selectedVal;
            return `
              <button
                type="button"
                class="pos-cfg-radio-card text-left p-2.5 rounded-md border transition cursor-pointer flex items-start gap-2 ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'border-slate-300 bg-white hover:bg-slate-50'}"
                data-pos-field="${fieldKey}"
                data-pos-value="${opt.value}"
                aria-pressed="${active ? 'true' : 'false'}"
              >
                <span class="pos-cfg-radio-dot mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${active ? 'border-[var(--color-primary)]' : 'border-slate-300'}">
                  <span class="w-2 h-2 rounded-full ${active ? 'bg-[var(--color-primary)]' : 'bg-transparent'}"></span>
                </span>
                <span class="min-w-0">
                  <span class="block text-xs font-semibold ${active ? 'text-[var(--color-primary)]' : 'text-slate-900'}">${escapeHtml(opt.title)}</span>
                  <span class="block text-[11px] text-slate-500 leading-snug mt-0.5">${escapeHtml(opt.desc)}</span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const catalogModeOpts = [
      { value: 'synced', title: 'Gunakan Katalog Toko', desc: 'Produk tampil otomatis di toko online dan kasir.' },
      { value: 'separated', title: 'Pisahkan Katalog', desc: 'Atur ketersediaan produk secara terpisah.' }
    ];
    const groupingModeOpts = [
      { value: 'by_pos_name', title: 'Gabungkan Produk', desc: 'Produk dengan nama kasir sama dijadikan satu kartu.' },
      { value: 'separate', title: 'Tampilkan Terpisah', desc: 'Setiap produk tampil sebagai kartu tersendiri.' }
    ];
    const clickModeOpts = [
      { value: 'toggle', title: 'Pilih / Batal Pilih', desc: 'Klik kartu untuk memilih atau membatalkan.' },
      { value: 'increment', title: 'Tambah Jumlah Otomatis', desc: 'Setiap klik langsung menambah jumlah pesanan.' }
    ];

    const renderDefImgRadioCard = (modeVal, title, desc, previewInnerHtml) => {
      const active = defMode === modeVal;
      return `
        <label class="pl-def-img-card p-3 rounded-md border cursor-pointer flex items-center gap-2.5 text-xs transition ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'border-slate-300 bg-white hover:bg-slate-50'}">
          <input type="radio" name="pl_default_image_mode" value="${modeVal}" ${active ? 'checked' : ''} class="sr-only" />
          ${previewInnerHtml}
          <div class="flex-1 min-w-0">
            <div class="pl-def-img-title font-semibold ${active ? 'text-[var(--color-primary)]' : 'text-slate-900'}">${escapeHtml(title)}</div>
            <div class="text-[11px] text-slate-500 leading-snug mt-0.5">${escapeHtml(desc)}</div>
          </div>
          <span class="pl-def-img-radio-dot w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${active ? 'border-[var(--color-primary)]' : 'border-slate-300'}">
            <span class="w-2 h-2 rounded-full ${active ? 'bg-[var(--color-primary)]' : 'bg-transparent'}"></span>
          </span>
        </label>
      `;
    };

    const renderAccordionCard = ({ idAttr = '', accKey, title, subtitle, badgeHtml = '', extraBorderClass = 'border-slate-200', bodyHtml }) => {
      const isOpen = activeSettingsAccordion === accKey;
      return `
        <section ${idAttr ? `id="${idAttr}"` : ''} class="pl-acc-card bg-white rounded-lg border ${extraBorderClass}" data-acc-key="${accKey}">
          <button type="button" class="pl-acc-header w-full p-4 flex items-center justify-between gap-3 text-left bg-white hover:bg-slate-50 transition cursor-pointer ${isOpen ? 'rounded-t-lg' : 'rounded-lg'}" data-acc-key="${accKey}" aria-expanded="${isOpen ? 'true' : 'false'}">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-sm font-bold text-slate-900">${escapeHtml(title)}</h3>
                ${badgeHtml}
              </div>
              <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(subtitle)}</p>
            </div>
            <span class="pl-acc-chevron w-7 h-7 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </span>
          </button>
          <div class="pl-acc-body ${isOpen ? '' : 'hidden '}px-4 pb-4 pt-3 border-t border-slate-100 rounded-b-lg space-y-3" data-acc-key="${accKey}">
            ${bodyHtml}
          </div>
        </section>
      `;
    };

    const isDirty = hasUnsavedSettingsChanges();

    return `
      <div class="w-full max-w-3xl mx-auto space-y-3 pb-2">
        <!-- Header Ringkas Pengaturan Daftar Produk -->
        <div class="bg-white rounded-lg border border-slate-200 p-4 flex items-center gap-3">
          <button type="button" id="btn-pl-settings-back" class="px-2.5 h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0 transition">
            <span>&larr; Kembali</span>
          </button>
          <h2 class="text-sm sm:text-base font-bold text-slate-900 truncate">Pengaturan Daftar Produk</h2>
        </div>

        <!-- 1. Aturan Default Input Gambar Produk -->
        ${renderAccordionCard({
          accKey: 'img_req',
          title: 'Aturan Default Input Gambar Produk',
          subtitle: 'Tentukan sifat wajib atau opsional foto produk per saluran penjualan.',
          bodyHtml: `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <div class="text-xs font-bold text-slate-800">Toko Online &amp; POS</div>
                ${renderReqSegmented('pl_img_req_both', reqBoth)}
              </div>
              <div class="space-y-1.5">
                <div class="text-xs font-bold text-slate-800">Khusus POS</div>
                ${renderReqSegmented('pl_img_req_pos_only', reqPosOnly)}
              </div>
            </div>
          `
        })}

        <!-- 2. Default Gambar Produk -->
        ${renderAccordionCard({
          accKey: 'default_img',
          title: 'Default Gambar Produk',
          subtitle: 'Tampilan pengganti pada Daftar Produk dan Pratinjau bila produk belum memiliki foto.',
          bodyHtml: `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              ${renderDefImgRadioCard(
                'product_icon',
                'Ikon Produk',
                'Ikon standar produk.',
                `<div class="w-11 h-11 rounded border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 text-slate-400">
                  <i data-lucide="package" class="w-5 h-5"></i>
                </div>`
              )}
              ${renderDefImgRadioCard(
                'image_text',
                'Ikon Gambar & Teks',
                'Ikon foto dengan keterangan',
                `<div class="w-11 h-11 rounded border border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-0.5 p-0.5 shrink-0 text-slate-400 overflow-hidden">
                  <i data-lucide="image" class="w-3.5 h-3.5 shrink-0"></i>
                  <span class="text-[6.5px] leading-[1.05] text-center font-medium text-slate-500">Belum ada foto</span>
                </div>`
              )}
              ${renderDefImgRadioCard(
                'manual_upload',
                'Upload Manual',
                'Unggah gambar bawaan toko.',
                `<div id="pl-def-card-manual-preview" class="w-11 h-11 rounded border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 text-slate-400">
                  ${defUrl ? `<img src="${escapeHtml(defUrl)}" alt="Default Produk" class="w-full h-full object-cover" />` : `<i data-lucide="upload" class="w-4 h-4"></i>`}
                </div>`
              )}
            </div>

            <div id="pl-default-image-upload-box" class="${defMode === 'manual_upload' ? 'flex' : 'hidden'} flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-md border border-slate-200 bg-slate-50">
              <div id="pl-default-image-preview" class="w-11 h-11 rounded border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0 text-slate-400">
                ${defUrl ? `<img src="${escapeHtml(defUrl)}" alt="Default Produk" class="w-full h-full object-cover" />` : `<i data-lucide="image" class="w-5 h-5"></i>`}
              </div>
              <div class="flex-1 min-w-0 space-y-1.5">
                <input type="file" id="input-pl-default-image-file" accept="image/jpeg,image/png,image/webp" class="w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-slate-700 hover:file:bg-slate-50 cursor-pointer" />
                <div class="flex items-center justify-end">
                  <button type="button" id="btn-clear-pl-default-image" class="${defUrl ? '' : 'hidden '}text-[11px] font-semibold text-red-600 hover:underline cursor-pointer shrink-0">Hapus Gambar</button>
                </div>
              </div>
            </div>
          `
        })}

        <!-- 3. Katalog & Tampilan Kasir -->
        ${renderAccordionCard({
          idAttr: 'card-pos-catalog-settings',
          accKey: 'pos_catalog',
          title: 'Katalog & Tampilan Kasir',
          subtitle: 'Atur penyelarasan katalog, pengelompokan produk, dan perilaku klik di kasir.',
          bodyHtml: `
            <div class="space-y-3">
              ${renderSimplePosGroup('catalog_mode', '1. Katalog Online & Kasir', catalogModeOpts, posSettings.catalog_mode)}
              ${renderSimplePosGroup('grouping_mode', '2. Pengelompokan Produk di Kasir', groupingModeOpts, posSettings.grouping_mode)}
              ${renderSimplePosGroup('simple_click_mode', '3. Perilaku Klik Produk', clickModeOpts, posSettings.simple_click_mode)}
            </div>
          `
        })}

        <!-- 4. Format ID Produk -->
        ${renderAccordionCard({
          idAttr: 'card-pl-setting-pid',
          accKey: 'pid_format',
          title: 'Format ID Produk',
          subtitle: 'Standar penomoran ID produk toko (dikunci permanen saat transaksi berjalan).',
          badgeHtml: pidFmt.locked ? `<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">Terkunci</span>` : '',
          extraBorderClass: (pendingPidLockBanner && !pidFmt.locked) ? 'border-[var(--color-primary)]' : 'border-slate-200',
          bodyHtml: pidFmt.locked ? `
            <div class="p-3 rounded-md bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div>
                <div class="text-[11px] text-slate-500">Prefix</div>
                <div class="font-mono font-semibold text-slate-900 mt-0.5">${pidFmt.prefix ? escapeHtml(pidFmt.prefix) : '(Tanpa Prefix)'}</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-500">Format Tanggal</div>
                <div class="font-mono font-semibold text-slate-900 mt-0.5">${pidSavedDateFormat !== 'none' ? escapeHtml(pidSavedDateFormat) : 'Tanpa Tanggal'}</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-500">Jumlah Digit</div>
                <div class="font-mono font-semibold text-slate-900 mt-0.5">${pidFmt.digits} digit</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-500">ID Berikutnya</div>
                <div class="font-mono font-bold mt-0.5" style="color: var(--color-primary);">${escapeHtml(pidPreview)}</div>
              </div>
            </div>
            ${ordersCount === 0 ? `
              <div class="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <span class="text-[11px] text-slate-500">Toko belum memiliki transaksi nyata. Format ID masih dapat dibuka untuk revisi.</span>
                <button type="button" id="pl-btn-unlock-pid-format" class="px-3 h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition cursor-pointer shrink-0">
                  Buka Kunci untuk Revisi
                </button>
              </div>
            ` : `
              <div class="text-[11px] text-slate-500 pt-0.5">
                Terkunci permanen karena sudah terdapat <span class="font-semibold text-slate-700">${ordersCount} transaksi</span> pada database.
              </div>
            `}
          ` : `
            ${pendingPidLockBanner && ordersCount > 0 ? `
              <div class="p-3 rounded-md border border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-xs text-slate-800 flex items-start gap-2">
                <i class="bi bi-info-circle-fill shrink-0 mt-0.5" style="color: var(--color-primary);"></i>
                <span>Toko sudah memiliki transaksi. Konfirmasi dan kunci <strong>Format ID Produk</strong> di bawah ini sebelum menambah produk baru.</span>
              </div>
            ` : ordersCount > 0 ? `
              <div class="p-2.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <i class="bi bi-exclamation-triangle-fill text-amber-600 shrink-0 mt-0.5"></i>
                <span>Transaksi sudah berjalan. Format ID produk hanya dapat dikunci 1 kali dan tidak dapat diubah lagi setelah disimpan.</span>
              </div>
            ` : `
              <div class="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                <i class="bi bi-info-circle text-slate-500 shrink-0 mt-0.5"></i>
                <span>Belum ada transaksi (${ordersCount} transaksi). Format ID produk masih dapat disesuaikan dan diuji coba sebelum dikunci.</span>
              </div>
            `}
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div class="sm:col-span-4 space-y-1">
                <label for="pl-input-pid-prefix" class="block text-xs font-semibold text-slate-700">Prefix (Opsional)</label>
                <input type="text" id="pl-input-pid-prefix" maxlength="12" value="${escapeHtml(effectivePidPrefix)}" placeholder="Cth: PRD-" class="w-full h-9 px-3 rounded-md border border-slate-300 text-sm font-mono text-slate-900 focus:border-[var(--color-primary)] outline-none bg-white" />
              </div>
              <div class="sm:col-span-4 space-y-1">
                <label class="block text-xs font-semibold text-slate-700">Jumlah Digit</label>
                ${renderPidCustomDropdown('pl-custom-select-pid-digits', 'pid_digits', pidDigitOptions, effectivePidDigits)}
              </div>
              <div class="sm:col-span-4 space-y-1">
                <label class="block text-xs font-semibold text-slate-700">Format Tanggal</label>
                ${renderPidCustomDropdown('pl-custom-select-pid-date', 'pid_date_format', pidDateOptions, effectivePidDateFormat)}
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div class="h-9 px-3 rounded-md bg-slate-50 border border-slate-200 inline-flex items-center gap-2">
                <span class="text-[11px] text-slate-500 shrink-0">Pratinjau ID:</span>
                <span id="pl-pid-format-preview" class="font-mono text-xs font-bold truncate" style="color: var(--color-primary);">${escapeHtml(pidPreview)}</span>
              </div>
              ${ordersCount > 0 ? `
                <button type="button" id="pl-btn-save-pid-format" class="btn-primary-brand px-4 h-9 rounded-md text-xs font-bold text-white shadow-none transition cursor-pointer shrink-0">
                  Konfirmasi &amp; Kunci Format
                </button>
              ` : ''}
            </div>
          `
        })}

        <!-- Footer Sticky Tombol Simpan Perubahan -->
        <div id="pl-settings-footer-bar" class="sticky bottom-2 z-10 bg-white rounded-lg border border-slate-200 p-3.5 flex items-center justify-between gap-3">
          <span id="pl-settings-dirty-hint" class="text-xs font-medium ${isDirty ? 'text-[var(--color-primary)]' : 'text-slate-400'}">
            ${isDirty ? 'Ada perubahan yang belum disimpan.' : 'Belum ada perubahan.'}
          </span>
          <button
            type="button"
            id="btn-save-pl-settings"
            ${isDirty ? '' : 'disabled'}
            class="h-9 px-4 rounded-md text-xs font-bold transition inline-flex items-center gap-1.5 shrink-0 ${isDirty ? 'btn-primary-brand text-white border border-transparent cursor-pointer' : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'}"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/></svg>
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </div>

      <!-- Modal Konfirmasi Keluar Tanpa Simpan -->
      <div id="modal-pl-unsaved-confirm" class="hidden fixed inset-0 z-50 bg-slate-900/40 items-center justify-center p-4">
        <div class="w-full max-w-sm bg-white rounded-lg border border-slate-200 p-4 space-y-3">
          <div class="space-y-1">
            <h3 class="text-sm font-bold text-slate-900">Perubahan Belum Disimpan</h3>
            <p class="text-xs text-slate-600 leading-relaxed">Anda memiliki perubahan pengaturan yang belum disimpan. Yakin ingin keluar dan membatalkan perubahan?</p>
          </div>
          <div class="flex items-center justify-end gap-2 pt-1">
            <button type="button" id="btn-pl-unsaved-stay" class="px-3.5 h-9 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition">
              Tetap di Halaman
            </button>
            <button type="button" id="btn-pl-unsaved-discard" class="px-3.5 h-9 rounded-md bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer transition">
              Keluar Tanpa Simpan
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function bindProductListSettingsEvents(appObj) {
    const ordersCount = (window.DB && typeof DB.getRealTransactionsCount === 'function') ? DB.getRealTransactionsCount() : 0;
    const btnSaveSettings = document.getElementById('btn-save-pl-settings');
    const dirtyHintEl = document.getElementById('pl-settings-dirty-hint');

    const syncSaveButtonState = () => {
      const dirty = hasUnsavedSettingsChanges();
      if (btnSaveSettings) {
        btnSaveSettings.disabled = !dirty;
        btnSaveSettings.className = `h-9 px-4 rounded-md text-xs font-bold transition inline-flex items-center gap-1.5 shrink-0 ${dirty ? 'btn-primary-brand text-white border border-transparent cursor-pointer' : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'}`;
      }
      if (dirtyHintEl) {
        dirtyHintEl.textContent = dirty ? 'Ada perubahan yang belum disimpan.' : 'Belum ada perubahan.';
        dirtyHintEl.className = `text-xs font-medium ${dirty ? 'text-[var(--color-primary)]' : 'text-slate-400'}`;
      }
    };

    // Accordion toggle
    document.querySelectorAll('.pl-acc-header').forEach(hdr => {
      hdr.addEventListener('click', () => {
        const key = hdr.getAttribute('data-acc-key') || '';
        const nextOpenKey = activeSettingsAccordion === key ? '' : key;
        activeSettingsAccordion = nextOpenKey;
        closeAllFilterDropdowns();
        document.querySelectorAll('.pl-acc-card').forEach(card => {
          const cardKey = card.getAttribute('data-acc-key') || '';
          const open = cardKey === nextOpenKey;
          const btn = card.querySelector('.pl-acc-header');
          const chev = card.querySelector('.pl-acc-chevron');
          const body = card.querySelector('.pl-acc-body');
          if (btn) {
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            btn.classList.toggle('rounded-t-lg', open);
            btn.classList.toggle('rounded-lg', !open);
          }
          if (chev) chev.classList.toggle('rotate-180', open);
          if (body) body.classList.toggle('hidden', !open);
        });
      });
    });

    // Tombol Kembali + Modal Konfirmasi
    const unsavedModal = document.getElementById('modal-pl-unsaved-confirm');
    const closeUnsavedModal = () => {
      if (unsavedModal) {
        unsavedModal.classList.add('hidden');
        unsavedModal.classList.remove('flex');
      }
    };
    const exitSettingsToList = () => {
      activeListTab = 'list';
      pendingPidLockBanner = false;
      initialSettingsSnapshot = null;
      draftSettingsState = null;
      renderList();
    };

    const btnBack = document.getElementById('btn-pl-settings-back');
    if (btnBack) {
      btnBack.addEventListener('click', () => {
        if (!hasUnsavedSettingsChanges()) {
          exitSettingsToList();
          return;
        }
        if (unsavedModal) {
          unsavedModal.classList.remove('hidden');
          unsavedModal.classList.add('flex');
        }
      });
    }

    const btnUnsavedStay = document.getElementById('btn-pl-unsaved-stay');
    const btnUnsavedDiscard = document.getElementById('btn-pl-unsaved-discard');
    if (btnUnsavedStay) btnUnsavedStay.addEventListener('click', closeUnsavedModal);
    if (btnUnsavedDiscard) {
      btnUnsavedDiscard.addEventListener('click', () => {
        closeUnsavedModal();
        exitSettingsToList();
      });
    }
    if (unsavedModal) {
      unsavedModal.addEventListener('click', e => {
        if (e.target === unsavedModal) closeUnsavedModal();
      });
    }

    // 1. Aturan Default Input Gambar Produk
    const syncImgReqPillsUI = () => {
      draftSettingsState.reqBoth = document.querySelector('input[name="pl_img_req_both"]:checked')?.value === 'optional' ? 'optional' : 'required';
      draftSettingsState.reqPosOnly = document.querySelector('input[name="pl_img_req_pos_only"]:checked')?.value === 'required' ? 'required' : 'optional';
      document.querySelectorAll('.pl-img-req-pill').forEach(lbl => {
        const inp = lbl.querySelector('input[type="radio"]');
        const isSel = Boolean(inp && inp.checked);
        lbl.className = `pl-img-req-pill flex-1 text-center py-1.5 px-2.5 rounded text-xs cursor-pointer transition select-none ${isSel ? 'bg-white text-[var(--color-primary)] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900 font-medium'}`;
      });
      syncSaveButtonState();
    };
    document.querySelectorAll('input[name="pl_img_req_both"], input[name="pl_img_req_pos_only"]').forEach(rad => {
      rad.addEventListener('change', syncImgReqPillsUI);
    });

    // 2. Default Gambar Produk
    const uploadBox = document.getElementById('pl-default-image-upload-box');
    const mainPreviewBox = document.getElementById('pl-default-image-preview');
    const cardManualPreview = document.getElementById('pl-def-card-manual-preview');
    const btnClearDefImg = document.getElementById('btn-clear-pl-default-image');

    const syncDefaultImagePreviews = () => {
      const url = draftSettingsState.defUrl;
      const thumbHtml = url
        ? `<img src="${escapeHtml(url)}" alt="Default Produk" class="w-full h-full object-cover" />`
        : null;
      if (mainPreviewBox) {
        mainPreviewBox.innerHTML = thumbHtml || '<i data-lucide="image" class="w-5 h-5"></i>';
      }
      if (cardManualPreview) {
        cardManualPreview.innerHTML = thumbHtml || '<i data-lucide="upload" class="w-4 h-4"></i>';
      }
      if (btnClearDefImg) {
        btnClearDefImg.classList.toggle('hidden', !url);
      }
      if (!thumbHtml && window.lucide) window.lucide.createIcons();
      syncSaveButtonState();
    };

    const syncDefaultImgModeCardsUI = () => {
      const mode = draftSettingsState.defMode;
      document.querySelectorAll('.pl-def-img-card').forEach(lbl => {
        const inp = lbl.querySelector('input[type="radio"]');
        const isSel = Boolean(inp && inp.checked);
        lbl.className = `pl-def-img-card p-3 rounded-md border cursor-pointer flex items-center gap-2.5 text-xs transition ${isSel ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'border-slate-300 bg-white hover:bg-slate-50'}`;
        const titleEl = lbl.querySelector('.pl-def-img-title');
        if (titleEl) {
          titleEl.className = `pl-def-img-title font-semibold ${isSel ? 'text-[var(--color-primary)]' : 'text-slate-900'}`;
        }
        const dotOuter = lbl.querySelector('.pl-def-img-radio-dot');
        const dotInner = dotOuter ? dotOuter.querySelector('span') : null;
        if (dotOuter) {
          dotOuter.className = `pl-def-img-radio-dot w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSel ? 'border-[var(--color-primary)]' : 'border-slate-300'}`;
        }
        if (dotInner) {
          dotInner.className = `w-2 h-2 rounded-full ${isSel ? 'bg-[var(--color-primary)]' : 'bg-transparent'}`;
        }
      });
      if (uploadBox) {
        uploadBox.classList.toggle('hidden', mode !== 'manual_upload');
        uploadBox.classList.toggle('flex', mode === 'manual_upload');
      }
      syncSaveButtonState();
    };

    document.querySelectorAll('input[name="pl_default_image_mode"]').forEach(rad => {
      rad.addEventListener('change', () => {
        draftSettingsState.defMode = rad.value;
        syncDefaultImgModeCardsUI();
      });
    });

    const inpDefaultImgFile = document.getElementById('input-pl-default-image-file');
    if (inpDefaultImgFile) {
      inpDefaultImgFile.addEventListener('change', async e => {
        const file = e.target && e.target.files ? e.target.files[0] : null;
        if (!file) return;
        const compressFn = (typeof window !== 'undefined' && typeof window.autoCompressImage === 'function')
          ? window.autoCompressImage
          : ((window.DB && typeof DB.autoCompressImage === 'function') ? DB.autoCompressImage : null);
        if (!compressFn) {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast('Fungsi kompresi gambar tidak tersedia.', 'error');
          }
          return;
        }
        try {
          draftSettingsState.defUrl = await compressFn(file, 1200, 1200, 0.8);
          draftSettingsState.defMode = 'manual_upload';
          const manualRad = document.querySelector('input[name="pl_default_image_mode"][value="manual_upload"]');
          if (manualRad) manualRad.checked = true;
          syncDefaultImgModeCardsUI();
          syncDefaultImagePreviews();
        } catch (err) {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast((err && err.message) || 'Gagal memproses gambar default.', 'error');
          }
        }
      });
    }

    if (btnClearDefImg) {
      btnClearDefImg.addEventListener('click', () => {
        draftSettingsState.defUrl = '';
        if (inpDefaultImgFile) inpDefaultImgFile.value = '';
        syncDefaultImagePreviews();
      });
    }

    // 3. Katalog & Tampilan Kasir
    document.querySelectorAll('#card-pos-catalog-settings .pos-cfg-radio-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const field = btn.getAttribute('data-pos-field');
        const val = btn.getAttribute('data-pos-value');
        if (!field || !val) return;
        draftSettingsState[field] = val;
        document.querySelectorAll(`#card-pos-catalog-settings .pos-cfg-radio-card[data-pos-field="${field}"]`).forEach(card => {
          const isSel = card.getAttribute('data-pos-value') === val;
          card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
          card.className = `pos-cfg-radio-card text-left p-2.5 rounded-md border transition cursor-pointer flex items-start gap-2 ${isSel ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]' : 'border-slate-300 bg-white hover:bg-slate-50'}`;
          const dotOuter = card.querySelector('.pos-cfg-radio-dot');
          const dotInner = dotOuter ? dotOuter.querySelector('span') : null;
          const titleSpan = card.querySelector('span.block.text-xs');
          if (dotOuter) {
            dotOuter.className = `pos-cfg-radio-dot mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSel ? 'border-[var(--color-primary)]' : 'border-slate-300'}`;
          }
          if (dotInner) {
            dotInner.className = `w-2 h-2 rounded-full ${isSel ? 'bg-[var(--color-primary)]' : 'bg-transparent'}`;
          }
          if (titleSpan) {
            titleSpan.className = `block text-xs font-semibold ${isSel ? 'text-[var(--color-primary)]' : 'text-slate-900'}`;
          }
        });
        syncSaveButtonState();
      });
    });

    // 4. Format ID Produk (Draft saat belum ada transaksi, Buka Kunci saat orders === 0, Kunci saat transaksi berjalan)
    bindGlobalFilterDropdownListeners();
    const inpPrefix = document.getElementById('pl-input-pid-prefix');
    const digitsWrap = document.getElementById('pl-custom-select-pid-digits');
    const dateWrap = document.getElementById('pl-custom-select-pid-date');
    const prevEl = document.getElementById('pl-pid-format-preview');

    const getSelectedPidDigits = () => {
      const raw = digitsWrap ? digitsWrap.getAttribute('data-value') : '';
      return Math.min(6, Math.max(3, parseInt(raw, 10) || 4));
    };
    const getSelectedPidDateFormat = () => {
      const raw = dateWrap ? dateWrap.getAttribute('data-value') : 'none';
      return ['none', 'DDMMYY', 'MMYY', 'YYMMDD'].includes(raw) ? raw : 'none';
    };

    const refreshPidPreview = () => {
      const curDigits = getSelectedPidDigits();
      const curDateFormat = getSelectedPidDateFormat();
      if (ordersCount === 0) {
        draftSettingsState.pid_prefix = inpPrefix ? String(inpPrefix.value || '').trim() : '';
        draftSettingsState.pid_digits = curDigits;
        draftSettingsState.pid_date_format = curDateFormat;
      }
      if (prevEl && window.DB && typeof DB.formatProductId === 'function') {
        prevEl.textContent = DB.formatProductId(
          inpPrefix ? inpPrefix.value : '',
          curDigits,
          1,
          curDateFormat
        );
      }
      syncSaveButtonState();
    };
    if (inpPrefix) inpPrefix.addEventListener('input', refreshPidPreview);

    document.querySelectorAll('.pl-pid-custom-select .pl-select-trigger').forEach(trigger => {
      trigger.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = trigger.closest('.pl-pid-custom-select');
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

    document.querySelectorAll('.pl-pid-custom-select .pl-select-option').forEach(optBtn => {
      optBtn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = optBtn.closest('.pl-pid-custom-select');
        if (!wrapper) return;
        const nextVal = optBtn.getAttribute('data-value') || '';
        const textSpan = optBtn.querySelector('span');
        const nextLabel = textSpan ? textSpan.textContent : nextVal;
        wrapper.setAttribute('data-value', nextVal);

        const trigger = wrapper.querySelector('.pl-select-trigger');
        const labelEl = wrapper.querySelector('.pl-pid-select-label');
        if (trigger) trigger.title = nextLabel;
        if (labelEl) labelEl.textContent = nextLabel;

        wrapper.querySelectorAll('.pl-select-option').forEach(btn => {
          const isSel = (btn.getAttribute('data-value') || '') === nextVal;
          btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
          btn.className = `pl-select-option w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs text-left transition cursor-pointer ${isSel ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold' : 'text-slate-700 hover:bg-slate-100/70 font-normal'}`;
          const oldCheck = btn.querySelector('.bi-check2');
          if (oldCheck) oldCheck.remove();
          if (isSel) {
            const checkEl = document.createElement('i');
            checkEl.className = 'bi bi-check2 text-sm font-bold shrink-0';
            btn.appendChild(checkEl);
          }
        });

        closeAllFilterDropdowns();
        refreshPidPreview();
      });
    });

    const btnUnlockPid = document.getElementById('pl-btn-unlock-pid-format');
    if (btnUnlockPid) {
      btnUnlockPid.addEventListener('click', () => {
        if (!window.DB || typeof DB.unlockProductIdFormat !== 'function') return;
        const res = DB.unlockProductIdFormat();
        if (!res || !res.ok) {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast((res && res.error) || 'Format ID gagal dibuka.', 'error');
          }
          return;
        }
        const unlockedFmt = res.format || {};
        initialSettingsSnapshot.pid_prefix = String(unlockedFmt.prefix || '').trim();
        initialSettingsSnapshot.pid_digits = parseInt(unlockedFmt.digits, 10) || 4;
        initialSettingsSnapshot.pid_date_format = ['none', 'DDMMYY', 'MMYY', 'YYMMDD'].includes(unlockedFmt.date_format)
          ? unlockedFmt.date_format
          : (unlockedFmt.include_date ? 'DDMMYY' : 'none');
        draftSettingsState.pid_prefix = initialSettingsSnapshot.pid_prefix;
        draftSettingsState.pid_digits = initialSettingsSnapshot.pid_digits;
        draftSettingsState.pid_date_format = initialSettingsSnapshot.pid_date_format;
        activeSettingsAccordion = 'pid_format';
        if (appObj && typeof appObj.showToast === 'function') {
          appObj.showToast('Format ID produk dibuka kembali untuk revisi.', 'info');
        }
        renderList();
      });
    }

    const btnSavePid = document.getElementById('pl-btn-save-pid-format');
    if (btnSavePid) {
      btnSavePid.addEventListener('click', () => {
        if (ordersCount <= 0) return;
        const prefixVal = inpPrefix ? inpPrefix.value : '';
        const digitsVal = getSelectedPidDigits();
        const dateFormatVal = getSelectedPidDateFormat();
        const res = DB.lockAndApplyProductIdFormat(prefixVal, digitsVal, dateFormatVal);
        if (!res || !res.ok) {
          if (appObj && typeof appObj.showToast === 'function') {
            appObj.showToast((res && res.error) || 'Format ID gagal dikunci.', 'error');
          }
          return;
        }
        const nextFmt = res.format || {};
        initialSettingsSnapshot.pid_prefix = String(nextFmt.prefix || '').trim();
        initialSettingsSnapshot.pid_digits = parseInt(nextFmt.digits, 10) || 4;
        initialSettingsSnapshot.pid_date_format = ['none', 'DDMMYY', 'MMYY', 'YYMMDD'].includes(nextFmt.date_format)
          ? nextFmt.date_format
          : (nextFmt.include_date ? 'DDMMYY' : 'none');
        draftSettingsState.pid_prefix = initialSettingsSnapshot.pid_prefix;
        draftSettingsState.pid_digits = initialSettingsSnapshot.pid_digits;
        draftSettingsState.pid_date_format = initialSettingsSnapshot.pid_date_format;
        pendingPidLockBanner = false;
        activeSettingsAccordion = 'pid_format';
        if (appObj && typeof appObj.showToast === 'function') {
          appObj.showToast('Format ID produk berhasil dikunci.', 'success');
        }
        renderList();
      });
    }

    if (btnSaveSettings) {
      btnSaveSettings.addEventListener('click', () => {
        if (!hasUnsavedSettingsChanges()) return;
        if (window.DB && typeof DB.updateSettings === 'function') {
          DB.updateSettings({
            product_image_req_both: draftSettingsState.reqBoth,
            product_image_req_pos_only: draftSettingsState.reqPosOnly,
            product_default_image_mode: draftSettingsState.defMode,
            product_default_image_url: draftSettingsState.defUrl
          });
        }
        if (window.DB && typeof DB.savePosSettings === 'function') {
          const savedPos = DB.savePosSettings({
            catalog_mode: draftSettingsState.catalog_mode,
            grouping_mode: draftSettingsState.grouping_mode,
            simple_click_mode: draftSettingsState.simple_click_mode
          });
          draftSettingsState.catalog_mode = savedPos.catalog_mode;
          draftSettingsState.grouping_mode = savedPos.grouping_mode;
          draftSettingsState.simple_click_mode = savedPos.simple_click_mode;
        }
        const pidFmtNow = (window.DB && typeof DB.getProductIdFormat === 'function') ? DB.getProductIdFormat() : { locked: false };
        if (ordersCount === 0 && !pidFmtNow.locked && window.DB && typeof DB.saveProductIdFormatDraft === 'function') {
          const pidChanged = (
            String(draftSettingsState.pid_prefix || '').trim() !== String(initialSettingsSnapshot.pid_prefix || '').trim() ||
            Number(draftSettingsState.pid_digits || 4) !== Number(initialSettingsSnapshot.pid_digits || 4) ||
            String(draftSettingsState.pid_date_format || 'none') !== String(initialSettingsSnapshot.pid_date_format || 'none')
          );
          if (pidChanged) {
            DB.saveProductIdFormatDraft(
              draftSettingsState.pid_prefix,
              draftSettingsState.pid_digits,
              draftSettingsState.pid_date_format
            );
          }
        }
        initialSettingsSnapshot = { ...draftSettingsState };
        syncSaveButtonState();
        if (appObj && typeof appObj.showToast === 'function') {
          appObj.showToast('Perubahan pengaturan berhasil disimpan.', 'success');
        }
      });
    }

    syncSaveButtonState();
  }

  function renderList() {
    const container = document.getElementById('list-container');
    if (!container) return;
    const appObj = getAppController();

    if (activeListTab === 'settings') {
      container.innerHTML = `
        <div class="w-full max-w-none px-2 sm:px-0 py-2 sm:py-0 pb-6 sm:pb-12">
          ${renderProductListSettingsHtml()}
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      bindProductListSettingsEvents(appObj);
      return;
    }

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
                  title="Pengaturan Daftar Produk"
                  aria-label="Pengaturan Daftar Produk"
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
        if (window.DB && typeof DB.requiresProductIdLockBeforeCreate === 'function' && DB.requiresProductIdLockBeforeCreate()) {
          openSettingsForPidLock();
          return;
        }
        if (appObj && typeof appObj.navigate === 'function') {
          appObj.navigate('create');
        }
      });
    }

    const btnEmptyAdd = document.getElementById('btn-empty-add-product');
    if (btnEmptyAdd) {
      btnEmptyAdd.addEventListener('click', () => {
        if (window.DB && typeof DB.requiresProductIdLockBeforeCreate === 'function' && DB.requiresProductIdLockBeforeCreate()) {
          openSettingsForPidLock();
          return;
        }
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
        const chevEl = wrapper.querySelector('.pl-status-chevron');
        if (chevEl) {
          const isOpen = chevEl.classList.contains('rotate-180');
          chevEl.className = `bi bi-chevron-down pl-status-chevron text-[11px] ${meta.key === 'both' ? '' : 'text-[var(--color-primary)] '}shrink-0 transition-transform duration-150${isOpen ? ' rotate-180' : ''}`;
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
        const exampleId = DB.formatProductId(fmt.prefix, fmt.digits, fmt.next_number || 1, Boolean(fmt.include_date));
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
              <span class="text-slate-600">Sertakan Tanggal (DDMMYY)</span>
              <span class="font-semibold text-slate-900">${fmt.include_date ? 'Aktif' : 'Tidak Aktif'}</span>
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
        const initPreview = DB.formatProductId(fmt.prefix || '', fmt.digits || 4, 1, Boolean(fmt.include_date));
        pidBody.innerHTML = `
          <div class="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
            <i class="bi bi-exclamation-triangle-fill text-amber-600 shrink-0 mt-0.5"></i>
            <div>
              <strong>Perhatian:</strong> Pengaturan format ID produk <strong>hanya dapat ditentukan 1 kali saja</strong> dan tidak dapat diubah lagi setelah disimpan.
            </div>
          </div>
          <div class="space-y-1.5">
            <label for="input-pid-prefix" class="block text-xs font-semibold text-slate-700">Huruf Awalan / Prefix (Opsional)</label>
            <input type="text" id="input-pid-prefix" maxlength="12" value="${escapeHtml(fmt.prefix || '')}" placeholder="Contoh: PRD-" class="w-full h-9 px-3 rounded-md border border-slate-300 text-sm font-mono text-slate-900 focus:border-[var(--color-primary)] outline-none bg-white" />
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
          <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input type="checkbox" id="chk-pid-include-date" ${fmt.include_date ? 'checked' : ''} class="w-4 h-4 rounded accent-[var(--color-primary)] cursor-pointer" />
            <span>Sertakan Tanggal (DDMMYY)</span>
          </label>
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
        const chkDate = document.getElementById('chk-pid-include-date');
        const prevEl = document.getElementById('pid-format-preview');
        const refreshPreview = () => {
          if (!prevEl) return;
          prevEl.textContent = DB.formatProductId(inpPrefix ? inpPrefix.value : '', selDigits ? selDigits.value : 4, 1, Boolean(chkDate && chkDate.checked));
        };
        if (inpPrefix) inpPrefix.addEventListener('input', refreshPreview);
        if (selDigits) selDigits.addEventListener('change', refreshPreview);
        if (chkDate) chkDate.addEventListener('change', refreshPreview);

        const btnCancel = document.getElementById('btn-cancel-pid-format');
        if (btnCancel) btnCancel.addEventListener('click', closePidFormatModal);

        const btnSave = document.getElementById('btn-save-pid-format');
        if (btnSave) {
          btnSave.addEventListener('click', () => {
            const res = DB.lockAndApplyProductIdFormat(inpPrefix ? inpPrefix.value : '', selDigits ? selDigits.value : 4, Boolean(chkDate && chkDate.checked));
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
      btnOpenPidFormat.addEventListener('click', () => {
        activeListTab = 'settings';
        pendingPidLockBanner = false;
        activeSettingsAccordion = 'img_req';
        initialSettingsSnapshot = null;
        draftSettingsState = null;
        renderList();
      });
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
      activeListTab = 'list';
      pendingPidLockBanner = false;
      activeSettingsAccordion = 'img_req';
      initialSettingsSnapshot = null;
      draftSettingsState = null;
      renderList();
    },
    render() {
      renderList();
    },
    openSettingsForPidLock,
    applyDefaultThumbFallback,
    checkStorefrontActivationRequirements
  };
})();

if (typeof window !== 'undefined') {
  window.ProductList = ProductList;
}

