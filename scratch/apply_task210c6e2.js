const fs = require('fs');

// 1. UPDATE js/product-form.js
let pf = fs.readFileSync('js/product-form.js', 'utf8');

// A. Replace FOOTER_ICONS_CATALOG, FOOTER_ICON_ALIASES, renderFooterBadgeIconHtml, and renderFooterIconGridHtml
const oldCatalogStart = '  const FOOTER_ICONS_CATALOG = [';
const oldCatalogEnd = '  function getUnicodeLength(str) {';

const newCatalogAndHelpers = `  const FOOTER_ICONS_CATALOG = [
    { id: 'none', label: 'Tanpa Ikon', icon: 'ban', category: 'Umum' },
    // Ikon Garis (Outline)
    { id: 'truck', label: 'Pengiriman Cepat', icon: 'truck', bi: 'truck', category: 'Logistik', style: 'outline' },
    { id: 'clock', label: 'Jam / Waktu', icon: 'clock', bi: 'clock', category: 'Waktu', style: 'outline' },
    { id: 'zap', label: 'Kilat / Express', icon: 'zap', bi: 'lightning-charge', category: 'Layanan', style: 'outline' },
    { id: 'shield-check', label: 'Garansi / Keamanan', icon: 'shield-check', bi: 'shield-check', category: 'Garansi', style: 'outline' },
    { id: 'minus', label: 'Strip / Garis', icon: 'minus', bi: 'dash-lg', category: 'Umum', style: 'outline' },
    { id: 'check-circle', label: 'Centang / Selesai', icon: 'check-circle', bi: 'check-circle', category: 'Status', style: 'outline' },
    { id: 'package', label: 'Paket / Kemasan', icon: 'package', bi: 'box-seam', category: 'Logistik', style: 'outline' },
    { id: 'calendar', label: 'Kalender / Jadwal', icon: 'calendar', bi: 'calendar', category: 'Waktu', style: 'outline' },
    { id: 'layers', label: 'Lapisan / Varian', icon: 'layers', bi: 'layers', category: 'Produk', style: 'outline' },
    { id: 'settings', label: 'Pengaturan / Kustom', icon: 'settings', bi: 'gear', category: 'Teknis', style: 'outline' },
    { id: 'wrench', label: 'Alat / Reparasi', icon: 'wrench', bi: 'wrench', category: 'Teknis', style: 'outline' },
    { id: 'palette', label: 'Palet / Desain', icon: 'palette', bi: 'palette', category: 'Desain', style: 'outline' },
    { id: 'tag', label: 'Label / Tag', icon: 'tag', bi: 'tag', category: 'Promo', style: 'outline' },
    { id: 'badge-percent', label: 'Diskon / Hemat', icon: 'badge-percent', bi: 'percent', category: 'Promo', style: 'outline' },
    { id: 'gift', label: 'Hadiah / Bonus', icon: 'gift', bi: 'gift', category: 'Promo', style: 'outline' },
    { id: 'map-pin', label: 'Lokasi / Toko', icon: 'map-pin', bi: 'geo-alt', category: 'Lokasi', style: 'outline' },
    { id: 'leaf', label: 'Ramah Lingkungan', icon: 'leaf', bi: 'flower1', category: 'Kualitas', style: 'outline' },
    { id: 'graduation-cap', label: 'Pendidikan / Edukasi', icon: 'graduation-cap', bi: 'mortarboard', category: 'Layanan', style: 'outline' },
    { id: 'headphones', label: 'Audio / Layanan CS', icon: 'headphones', bi: 'headset', category: 'Layanan', style: 'outline' },
    { id: 'sparkles', label: 'Kualitas Premium', icon: 'sparkles', bi: 'stars', category: 'Kualitas', style: 'outline' },
    { id: 'award', label: 'Penghargaan / Terbaik', icon: 'award', bi: 'award', category: 'Kualitas', style: 'outline' },
    { id: 'printer', label: 'Percetakan / Cetak', icon: 'printer', bi: 'printer', category: 'Produksi', style: 'outline' },
    { id: 'star', label: 'Bintang / Unggulan', icon: 'star', bi: 'star', category: 'Kualitas', style: 'outline' },
    { id: 'heart', label: 'Favorit / Disukai', icon: 'heart', bi: 'heart', category: 'Kualitas', style: 'outline' },
    { id: 'shield', label: 'Perisai / Aman', icon: 'shield', bi: 'shield', category: 'Garansi', style: 'outline' },
    { id: 'patch-check', label: 'Sertifikasi / Resmi', icon: 'badge-check', bi: 'patch-check', category: 'Kualitas', style: 'outline' },
    { id: 'chat-dots', label: 'Chat / Konsultasi', icon: 'message-circle', bi: 'chat-dots', category: 'Layanan', style: 'outline' },
    { id: 'bag-check', label: 'Belanja Praktis', icon: 'shopping-bag', bi: 'bag-check', category: 'Layanan', style: 'outline' },

    // Ikon Penuh (Solid / Filled)
    { id: 'star-fill', label: 'Bintang (Solid)', bi: 'star-fill', category: 'Kualitas', style: 'solid' },
    { id: 'shield-fill-check', label: 'Garansi / Keamanan (Solid)', bi: 'shield-fill-check', category: 'Garansi', style: 'solid' },
    { id: 'shield-fill', label: 'Perisai (Solid)', bi: 'shield-fill', category: 'Garansi', style: 'solid' },
    { id: 'heart-fill', label: 'Favorit / Disukai (Solid)', bi: 'heart-fill', category: 'Kualitas', style: 'solid' },
    { id: 'truck-front-fill', label: 'Pengiriman Cepat (Solid)', bi: 'truck-front-fill', category: 'Logistik', style: 'solid' },
    { id: 'clock-fill', label: 'Jam / Waktu (Solid)', bi: 'clock-fill', category: 'Waktu', style: 'solid' },
    { id: 'lightning-charge-fill', label: 'Kilat / Express (Solid)', bi: 'lightning-charge-fill', category: 'Layanan', style: 'solid' },
    { id: 'check-circle-fill', label: 'Centang / Terverifikasi (Solid)', bi: 'check-circle-fill', category: 'Status', style: 'solid' },
    { id: 'box-seam-fill', label: 'Paket / Kemasan (Solid)', bi: 'box-seam-fill', category: 'Logistik', style: 'solid' },
    { id: 'calendar-fill', label: 'Kalender / Jadwal (Solid)', bi: 'calendar-fill', category: 'Waktu', style: 'solid' },
    { id: 'gift-fill', label: 'Hadiah / Bonus (Solid)', bi: 'gift-fill', category: 'Promo', style: 'solid' },
    { id: 'tag-fill', label: 'Label / Promo (Solid)', bi: 'tag-fill', category: 'Promo', style: 'solid' },
    { id: 'geo-alt-fill', label: 'Lokasi / Toko (Solid)', bi: 'geo-alt-fill', category: 'Lokasi', style: 'solid' },
    { id: 'award-fill', label: 'Penghargaan / Terbaik (Solid)', bi: 'award-fill', category: 'Kualitas', style: 'solid' },
    { id: 'patch-check-fill', label: 'Sertifikasi / Resmi (Solid)', bi: 'patch-check-fill', category: 'Kualitas', style: 'solid' },
    { id: 'chat-dots-fill', label: 'Chat / Konsultasi (Solid)', bi: 'chat-dots-fill', category: 'Layanan', style: 'solid' },
    { id: 'bag-check-fill', label: 'Belanja Praktis (Solid)', bi: 'bag-check-fill', category: 'Layanan', style: 'solid' },
    { id: 'gear-fill', label: 'Pengaturan / Kustom (Solid)', bi: 'gear-fill', category: 'Teknis', style: 'solid' }
  ];

  function getUnicodeLength(str) {`;

if (!pf.includes(oldCatalogStart)) {
  throw new Error('Could not find oldCatalogStart in product-form.js');
}

const catStartIndex = pf.indexOf(oldCatalogStart);
const catEndIndex = pf.indexOf(oldCatalogEnd);
pf = pf.substring(0, catStartIndex) + newCatalogAndHelpers + pf.substring(catEndIndex + oldCatalogEnd.length);

// B. Update FOOTER_ICON_ALIASES and normalizeFooterIconId and renderFooterIconGridHtml
const oldAliasesStart = '  const FOOTER_ICON_ALIASES = {';
const oldGridEnd = '  function evaluateFooterValidationState() {';

const newAliasesAndGrid = `  const FOOTER_ICON_ALIASES = {
    '': 'none',
    none: 'none',
    ban: 'none',
    'tanpa-ikon': 'none',
    check: 'check-circle',
    'bi-star': 'star',
    'bi-star-fill': 'star-fill',
    'bi-shield': 'shield',
    'bi-shield-fill': 'shield-fill',
    'bi-shield-check': 'shield-check',
    'bi-shield-fill-check': 'shield-fill-check',
    'shield-fill': 'shield-fill',
    'bi-heart': 'heart',
    'bi-heart-fill': 'heart-fill',
    'bi-truck': 'truck',
    'bi-truck-front-fill': 'truck-front-fill',
    'truck-fill': 'truck-front-fill',
    'truck-front': 'truck',
    'bi-clock': 'clock',
    'bi-clock-fill': 'clock-fill',
    'zap-fill': 'lightning-charge-fill',
    'lightning': 'zap',
    'lightning-fill': 'lightning-charge-fill',
    'bi-lightning-charge': 'zap',
    'bi-lightning-charge-fill': 'lightning-charge-fill',
    'bi-check-circle': 'check-circle',
    'bi-check-circle-fill': 'check-circle-fill',
    'box': 'package',
    'box-fill': 'box-seam-fill',
    'package-fill': 'box-seam-fill',
    'bi-box-seam': 'package',
    'bi-box-seam-fill': 'box-seam-fill',
    'bi-calendar': 'calendar',
    'bi-calendar-fill': 'calendar-fill',
    'bi-gift': 'gift',
    'bi-gift-fill': 'gift-fill',
    'bi-tag': 'tag',
    'bi-tag-fill': 'tag-fill',
    'map-pin-fill': 'geo-alt-fill',
    'bi-geo-alt': 'map-pin',
    'bi-geo-alt-fill': 'geo-alt-fill',
    'bi-award': 'award',
    'bi-award-fill': 'award-fill',
    'bi-patch-check': 'patch-check',
    'bi-patch-check-fill': 'patch-check-fill',
    'settings-fill': 'gear-fill',
    'bi-gear': 'settings',
    'bi-gear-fill': 'gear-fill',
    'bi-chat-dots': 'chat-dots',
    'bi-chat-dots-fill': 'chat-dots-fill',
    'bi-bag-check': 'bag-check',
    'bi-bag-check-fill': 'bag-check-fill'
  };

  function normalizeFooterTextForComparison(rawText) {
    return String(rawText ?? '')
      .trim()
      .replace(/\\s+/g, ' ')
      .toLowerCase();
  }

  function isValidFooterText(rawText) {
    if (rawText === null || rawText === undefined) return false;
    const str = String(rawText);
    if (!str.trim()) return false;
    return getUnicodeLength(str) <= 32;
  }

  function normalizeFooterIconId(iconId, fallbackId = 'none') {
    if (iconId === null || iconId === undefined) return fallbackId;
    let cleaned = String(iconId).trim().toLowerCase().replace(/^lucide:/, '');
    if (Object.prototype.hasOwnProperty.call(FOOTER_ICON_ALIASES, cleaned)) {
      cleaned = FOOTER_ICON_ALIASES[cleaned];
    }
    const noBi = cleaned.replace(/^bi-/, '');
    if (Object.prototype.hasOwnProperty.call(FOOTER_ICON_ALIASES, noBi)) {
      cleaned = FOOTER_ICON_ALIASES[noBi];
    }
    return FOOTER_ICONS_CATALOG.some(c => c.id === cleaned) ? cleaned : fallbackId;
  }

  function getEffectiveFooterIconId(rawText, savedIconId, fallbackSavedIcon = 'none') {
    if (!isValidFooterText(rawText)) return 'none';
    return normalizeFooterIconId(savedIconId, fallbackSavedIcon);
  }

  function renderFooterBadgeIconHtml(iconId, extraClass = 'w-3.5 h-3.5 shrink-0') {
    if (!iconId || iconId === 'none' || iconId === 'ban' || iconId === 'tanpa-ikon') return '';
    const normId = normalizeFooterIconId(iconId, 'none');
    if (normId === 'none') return '';
    const item = FOOTER_ICONS_CATALOG.find(c => c.id === normId);
    if (item) {
      if (item.bi) {
        return \`<i class="bi bi-\${escapeHtml(item.bi)} \${extraClass}"></i>\`;
      }
      if (item.icon) {
        return \`<i data-lucide="\${escapeHtml(item.icon)}" class="\${extraClass}"></i>\`;
      }
    }
    const clean = String(normId).trim().toLowerCase().replace(/^lucide:/, '');
    if (clean.includes('-fill') || clean.startsWith('bi-')) {
      const biName = clean.replace(/^bi-/, '');
      return \`<i class="bi bi-\${escapeHtml(biName)} \${extraClass}"></i>\`;
    }
    return \`<i data-lucide="\${escapeHtml(clean)}" class="\${extraClass}"></i>\`;
  }

  function renderFooterIconGridHtml(currentIconId, pickerId, otherActiveIconId = 'none') {
    const normalizedCur = normalizeFooterIconId(currentIconId, pickerId.includes('footer-2') ? 'minus' : 'truck');
    const normalizedOther = normalizeFooterIconId(otherActiveIconId, 'none');

    const renderItemBtn = (item) => {
      const isSel = normalizedCur === item.id;
      const isDisabledOther = item.id !== 'none' && normalizedOther !== 'none' && item.id === normalizedOther;
      let iconInner = '';
      if (item.id === 'none') {
        iconInner = '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>';
      } else if (item.bi) {
        iconInner = \`<i class="bi bi-\${escapeHtml(item.bi)} text-sm leading-none"></i>\`;
      } else if (item.icon) {
        iconInner = \`<i data-lucide="\${escapeHtml(item.icon)}" class="w-4 h-4"></i>\`;
      } else {
        iconInner = \`<i class="bi bi-\${escapeHtml(item.id)} text-sm leading-none"></i>\`;
      }

      const btnTitle = isDisabledOther ? \`\${item.label} — Digunakan pada footer lainnya.\` : item.label;
      return \`
        <button type="button" class="btn-footer-icon-item w-8 h-8 rounded-md flex items-center justify-center transition \${isDisabledOther ? 'is-disabled-other bg-slate-100 text-slate-300 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'} \${isSel && !isDisabledOther ? 'ring-2 ring-emerald-500 bg-emerald-50 text-emerald-600' : (isSel && isDisabledOther ? 'ring-2 ring-red-400 bg-red-50 text-red-400' : (!isDisabledOther ? 'text-slate-600' : ''))}" data-icon-id="\${item.id}" data-picker="\${pickerId}" title="\${escapeHtml(btnTitle)}" aria-disabled="\${isDisabledOther ? 'true' : 'false'}" \${isDisabledOther ? 'disabled' : ''} role="menuitem">
          \${iconInner}
        </button>
      \`;
    };

    const outlineItems = FOOTER_ICONS_CATALOG.filter(it => it.style !== 'solid');
    const solidItems = FOOTER_ICONS_CATALOG.filter(it => it.style === 'solid');

    return \`
      <div class="space-y-2">
        <div>
          <div class="text-[9px] font-semibold text-slate-400 uppercase tracking-wider mb-1 px-1">Ikon Garis (Outline)</div>
          <div class="grid grid-cols-6 gap-1">
            \${outlineItems.map(renderItemBtn).join('')}
          </div>
        </div>
        <div class="pt-1 border-t border-slate-100">
          <div class="text-[9px] font-semibold text-slate-400 uppercase tracking-wider mb-1 px-1">Ikon Penuh (Solid)</div>
          <div class="grid grid-cols-6 gap-1">
            \${solidItems.map(renderItemBtn).join('')}
          </div>
        </div>
      </div>
    \`;
  }

  function evaluateFooterValidationState() {`;

const aliasStartIndex = pf.indexOf(oldAliasesStart);
const gridEndIndex = pf.indexOf(oldGridEnd);
pf = pf.substring(0, aliasStartIndex) + newAliasesAndGrid + pf.substring(gridEndIndex + oldGridEnd.length);

// C. Update syncFooterControlsUI to also sync color controls (disable/enable) and use renderFooterBadgeIconHtml
const oldSyncControlsStart = '  function syncFooterControlsUI() {';
const oldSyncControlsEnd = '  function syncFooterInlineValidation(options = {}) {';

const newSyncControls = `  function syncFooterControlsUI() {
    if (typeof document === 'undefined') return;
    const state = evaluateFooterValidationState();

    const syncStripIconControls = (stripNum, isValid, effIcon, otherEffIcon) => {
      const btnIds = stripNum === 1
        ? ['btn-footer-icon-picker-side', 'btn-footer-icon-picker-mob']
        : ['btn-footer-2-icon-picker-side', 'btn-footer-2-icon-picker-mob'];
      const previewIds = stripNum === 1
        ? ['preview-footer-icon-side', 'preview-footer-icon-mob']
        : ['preview-footer-2-icon-side', 'preview-footer-2-icon-mob'];
      const menuIds = stripNum === 1
        ? ['menu-footer-icon-picker-side', 'menu-footer-icon-picker-mob']
        : ['menu-footer-2-icon-picker-side', 'menu-footer-2-icon-picker-mob'];
      const noticeIds = stripNum === 1
        ? ['notice-footer-icon-picker-side', 'notice-footer-icon-picker-mob']
        : ['notice-footer-2-icon-picker-side', 'notice-footer-2-icon-picker-mob'];
      const pickerPrefix = stripNum === 1 ? 'footer-1' : 'footer-2';
      const step2SelId = stripNum === 1 ? 'select-card-footer-icon' : 'select-card-footer-2-icon';

      btnIds.forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.disabled = !isValid;
        btn.setAttribute('aria-disabled', isValid ? 'false' : 'true');
        if (!isValid) {
          btn.classList.add('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
          btn.classList.remove('bg-white', 'hover:bg-slate-50', 'cursor-pointer');
          btn.setAttribute('aria-expanded', 'false');
          btn.setAttribute('title', \`Isi Label Footer \${stripNum} terlebih dahulu untuk memilih ikon\`);
        } else {
          btn.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
          btn.classList.add('bg-white', 'hover:bg-slate-50', 'cursor-pointer');
          btn.setAttribute('title', \`Pilih Ikon Footer \${stripNum}\`);
        }
      });

      if (!isValid) {
        menuIds.forEach(id => {
          document.getElementById(id)?.classList.add('hidden');
        });
      }

      previewIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = (!isValid || effIcon === 'none')
          ? '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>'
          : renderFooterBadgeIconHtml(effIcon, 'w-3.5 h-3.5');
      });

      let hasDisabledOther = false;
      document.querySelectorAll(\`.btn-footer-icon-item[data-picker^="\${pickerPrefix}"]\`).forEach(itemBtn => {
        const icId = itemBtn.getAttribute('data-icon-id');
        const catalogItem = FOOTER_ICONS_CATALOG.find(c => c.id === icId);
        const baseLabel = catalogItem ? catalogItem.label : icId;
        const isDisabledOther = icId !== 'none' && otherEffIcon !== 'none' && icId === otherEffIcon;
        const isSel = isValid && icId === effIcon;
        if (isDisabledOther) hasDisabledOther = true;
        itemBtn.disabled = isDisabledOther;
        itemBtn.setAttribute('aria-disabled', isDisabledOther ? 'true' : 'false');
        itemBtn.setAttribute('title', isDisabledOther ? \`\${baseLabel} — Digunakan pada footer lainnya.\` : baseLabel);
        itemBtn.className = \`btn-footer-icon-item w-8 h-8 rounded-md flex items-center justify-center transition \${isDisabledOther ? 'is-disabled-other bg-slate-100 text-slate-300 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'} \${isSel && !isDisabledOther ? 'ring-2 ring-emerald-500 bg-emerald-50 text-emerald-600' : (isSel && isDisabledOther ? 'ring-2 ring-red-400 bg-red-50 text-red-400' : (!isDisabledOther ? 'text-slate-600' : ''))}\`;
      });

      noticeIds.forEach(id => {
        const noticeEl = document.getElementById(id);
        if (!noticeEl) return;
        if (hasDisabledOther) {
          noticeEl.classList.remove('hidden');
        } else {
          noticeEl.classList.add('hidden');
        }
      });

      const step2Sel = document.getElementById(step2SelId);
      if (step2Sel) {
        step2Sel.disabled = !isValid;
        if (!isValid) {
          step2Sel.classList.add('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
          step2Sel.value = 'none';
        } else {
          step2Sel.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
          step2Sel.value = effIcon;
        }
        Array.from(step2Sel.options || []).forEach(opt => {
          const catItem = FOOTER_ICONS_CATALOG.find(c => c.id === opt.value);
          if (!catItem) return;
          const usedByOther = opt.value !== 'none' && otherEffIcon !== 'none' && opt.value === otherEffIcon;
          opt.disabled = usedByOther;
          opt.textContent = usedByOther
            ? \`\${catItem.label} (\${catItem.id}) — Digunakan pada footer lainnya.\`
            : \`\${catItem.label} (\${catItem.id})\`;
        });
      }
    };

    const syncStripColorControls = (stripNum, isValid) => {
      const colorInputIds = stripNum === 1
        ? [
            'cfg-footer-bg-color-side', 'cfg-footer-bg-hex-side',
            'cfg-footer-text-color-side', 'cfg-footer-text-hex-side',
            'cfg-footer-bg-color', 'cfg-footer-bg-hex',
            'cfg-footer-text-color', 'cfg-footer-text-hex',
            'cfg-footer-bg-color-mob', 'cfg-footer-bg-hex-mob',
            'cfg-footer-text-color-mob', 'cfg-footer-text-hex-mob'
          ]
        : [
            'cfg-footer-2-bg-color-side', 'cfg-footer-2-bg-hex-side',
            'cfg-footer-2-text-color-side', 'cfg-footer-2-text-hex-side',
            'cfg-footer-2-bg-color', 'cfg-footer-2-bg-hex',
            'cfg-footer-2-text-color', 'cfg-footer-2-text-hex',
            'cfg-footer-2-bg-color-mob', 'cfg-footer-2-bg-hex-mob',
            'cfg-footer-2-text-color-mob', 'cfg-footer-2-text-hex-mob'
          ];

      colorInputIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.disabled = !isValid;
        if (!isValid) {
          el.classList.add('opacity-50', 'cursor-not-allowed');
          el.classList.remove('cursor-pointer');
          if (el.tagName === 'INPUT' && el.type === 'text') {
            el.classList.add('bg-slate-100');
          }
          el.setAttribute('title', \`Isi Label Footer \${stripNum} terlebih dahulu untuk mengatur warna\`);
        } else {
          el.classList.remove('opacity-50', 'cursor-not-allowed');
          if (el.tagName === 'INPUT' && el.type === 'color') {
            el.classList.add('cursor-pointer');
          } else if (el.tagName === 'INPUT' && el.type === 'text') {
            el.classList.remove('bg-slate-100');
          }
          el.removeAttribute('title');
        }
      });
    };

    syncStripIconControls(1, state.f1Valid, state.f1EffIcon, state.f2EffIcon);
    syncStripIconControls(2, state.f2Valid, state.f2EffIcon, state.f1EffIcon);
    syncStripColorControls(1, state.f1Valid);
    syncStripColorControls(2, state.f2Valid);

    const btnAddF2 = document.getElementById('btn-add-card-footer-2');
    if (btnAddF2) {
      btnAddF2.disabled = !state.f1Valid;
      if (!state.f1Valid) {
        btnAddF2.classList.add('opacity-50', 'cursor-not-allowed');
        btnAddF2.classList.remove('hover:border-[var(--color-primary)]', 'hover:text-[var(--color-primary)]', 'hover:bg-emerald-50/30', 'cursor-pointer');
        btnAddF2.setAttribute('title', 'Isi Label Footer 1 terlebih dahulu untuk menambahkan Footer 2');
      } else {
        btnAddF2.classList.remove('opacity-50', 'cursor-not-allowed');
        btnAddF2.classList.add('hover:border-[var(--color-primary)]', 'hover:text-[var(--color-primary)]', 'hover:bg-emerald-50/30', 'cursor-pointer');
        btnAddF2.setAttribute('title', 'Tambah Label Footer 2');
      }
    }

    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function syncFooterInlineValidation(options = {}) {`;

const syncStartIndex = pf.indexOf(oldSyncControlsStart);
const syncEndIndex = pf.indexOf(oldSyncControlsEnd);
pf = pf.substring(0, syncStartIndex) + newSyncControls + pf.substring(syncEndIndex + oldSyncControlsEnd.length);

// D. Add Footer input identification & mutual exclusion helper above bindCleanDatalistPopovers
const helperAnchor = '  function isCustomLabelInput(el) {';
const newFooterDatalistHelpers = `  function isFooter1TextInput(el) {
    if (!el) return false;
    return el.id === 'input-card-footer-text-side' || el.id === 'input-card-footer-text' || el.id === 'input-card-footer-text-mob';
  }

  function isFooter2TextInput(el) {
    if (!el) return false;
    return el.id === 'input-card-footer-2-text-side' || el.id === 'input-card-footer-2-text' || el.id === 'input-card-footer-2-text-mob';
  }

  function isFooterTextInput(el) {
    return isFooter1TextInput(el) || isFooter2TextInput(el);
  }

  function getOtherFooterNormalizedText(currentInput) {
    let otherVal = '';
    if (isFooter1TextInput(currentInput)) {
      const f2El = document.getElementById('input-card-footer-2-text-side') || document.getElementById('input-card-footer-2-text') || document.getElementById('input-card-footer-2-text-mob');
      otherVal = f2El ? f2El.value : (primaryState.card_footer_2_text || '');
    } else if (isFooter2TextInput(currentInput)) {
      const f1El = document.getElementById('input-card-footer-text-side') || document.getElementById('input-card-footer-text') || document.getElementById('input-card-footer-text-mob');
      otherVal = f1El ? f1El.value : (primaryState.card_footer_text || '');
    }
    return normalizeFooterTextForComparison(otherVal);
  }

  function isCustomLabelInput(el) {`;

pf = pf.replace(helperAnchor, newFooterDatalistHelpers);

// E. Add mutual exclusion filtering in renderItems of bindCleanDatalistPopovers
const renderItemsAnchor = `      function renderItems(filterText = '', isExplicitOpen = false) {
        const options = getOptionsForDatalist(datalistId);`;

const newRenderItemsStart = `      function renderItems(filterText = '', isExplicitOpen = false) {
        let options = getOptionsForDatalist(datalistId);

        // Mutual exclusion saran Footer 1 dan Footer 2 (Task 2.10C-6E-2):
        if (isFooterTextInput(input)) {
          const otherFooterNorm = getOtherFooterNormalizedText(input);
          if (otherFooterNorm) {
            options = options.filter(opt => {
              const optVal = typeof opt === 'object' && opt !== null ? (opt.value || opt.label || '') : String(opt || '');
              return normalizeFooterTextForComparison(optVal) !== otherFooterNorm;
            });
          }
        }`;

pf = pf.replace(renderItemsAnchor, newRenderItemsStart);

// F. Update renderForm markup in section-step1-input7-footers (adding 'Minimal 1 – Maksimal 32 karakter', updating maxlength, icon picker header, and renderFooterBadgeIconHtml)
const oldSectionStart = '<div id="section-step1-input7-footers"';
const oldSectionEnd = '<!-- Input 3 di Card 2: Rating Produk -->';

const newFootersMarkup = `<div id="section-step1-input7-footers" class="\${primaryState.card_variant === 'C' ? 'space-y-4' : 'hidden'}">
                      <hr class="border-slate-100" />
                      <div>
                        <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <i class="bi bi-layers text-emerald-600"></i>
                          <span>Footer Kartu</span>
                          <span class="text-[9px] font-normal px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded font-mono ml-1">Detail</span>
                        </label>
                        <p class="text-xs text-slate-500 mt-0.5">Informasi layanan atau keunggulan toko di bagian bawah kartu etalase.</p>
                      </div>

                      <!-- Label Footer 1 -->
                      <div id="container-card-footer-1" class="space-y-2">
                        <div>
                          <div class="flex items-center justify-between mb-0.5">
                            <label for="input-card-footer-text-side" class="block text-[11px] font-semibold text-slate-700">Label Footer 1 *</label>
                            <span id="footer-text-char-count-side" class="text-[9px] font-mono text-slate-400 font-normal">\${getUnicodeLength(primaryState.card_footer_text)}/32</span>
                          </div>
                          <div class="relative w-full clean-datalist-wrapper">
                            <input type="text" id="input-card-footer-text-side" list="footer-texts-history-list" data-datalist-id="footer-texts-history-list" autocomplete="off" placeholder="Pilih/Input" maxlength="100" value="\${escapeHtml(primaryState.card_footer_text || '')}" class="clean-datalist-input w-full px-2.5 pr-8 py-1.5 text-xs rounded-md border border-slate-200 focus:border-[var(--color-primary)] outline-none bg-white font-normal" />
                          </div>
                          <div class="text-[10px] text-slate-400 font-normal mt-0.5">Minimal 1 – Maksimal 32 karakter</div>
                          <div id="error-card-footer-text-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg">Label Footer 1 wajib diisi.</span></div>
                        </div>
                        <div class="grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1fr)] max-[350px]:grid-cols-1 gap-2">
                          <!-- Ikon Footer 1 -->
                          <div>
                            <label class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Ikon</label>
                            <div class="relative" id="container-footer-icon-picker-side">
                              <button type="button" id="btn-footer-icon-picker-side" aria-haspopup="true" aria-expanded="false" class="w-14 h-7 px-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs font-normal text-slate-700 transition cursor-pointer select-none" title="Pilih Ikon Footer 1">
                                <span id="preview-footer-icon-side" class="flex items-center justify-center shrink-0">
                                  \${(primaryState.footer_badge_icon && primaryState.footer_badge_icon !== 'none') ? renderFooterBadgeIconHtml(primaryState.footer_badge_icon, 'w-3.5 h-3.5') : \`<i class="bi bi-slash-circle text-slate-400 text-xs"></i>\`}
                                </span>
                                <i class="bi bi-chevron-down text-[10px] text-slate-400 shrink-0 ml-0.5"></i>
                              </button>
                              <div id="menu-footer-icon-picker-side" class="hidden absolute left-0 top-full mt-1 z-30 w-60 max-w-[calc(100vw-2.5rem)] p-2 bg-white rounded-lg shadow-xl border border-slate-200" role="menu">
                                <div class="text-[10px] font-normal text-slate-500 mb-1.5 px-0.5 flex items-center justify-between">
                                  <span>Pilih Ikon</span>
                                  <span class="text-[9px] font-normal text-slate-400">\${FOOTER_ICONS_CATALOG.length} ikon</span>
                                </div>
                                <div class="max-h-56 overflow-y-auto p-0.5" id="grid-footer-icon-picker-side">
                                  \${renderFooterIconGridHtml(getEffectiveFooterIconId(primaryState.card_footer_text, primaryState.footer_badge_icon, 'truck'), 'footer-1-side', getEffectiveFooterIconId(primaryState.card_footer_2_text, primaryState.footer_2_badge_icon, 'minus'))}
                                </div>
                                <div id="notice-footer-icon-picker-side" class="hidden text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-1 mt-1.5 font-normal">Digunakan pada footer lainnya.</div>
                              </div>
                            </div>
                          </div>
                          <!-- Warna Latar Footer 1 -->
                          <div class="min-w-0">
                            <label for="cfg-footer-bg-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Latar</label>
                            <div class="flex items-center gap-1.5">
                              <input type="color" id="cfg-footer-bg-color-side" value="\${primaryState.footer_bg_color || '#059669'}" class="w-7 h-7 p-0.5 rounded border border-slate-200 cursor-pointer shrink-0 bg-white" />
                              <input type="text" id="cfg-footer-bg-hex-side" maxlength="7" value="\${primaryState.footer_bg_color || '#059669'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />
                            </div>
                          </div>
                          <!-- Warna Teks Footer 1 -->
                          <div class="min-w-0">
                            <label for="cfg-footer-text-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Teks</label>
                            <div class="flex items-center gap-1.5">
                              <input type="color" id="cfg-footer-text-color-side" value="\${primaryState.footer_text_color || '#ffffff'}" class="w-7 h-7 p-0.5 rounded border border-slate-200 cursor-pointer shrink-0 bg-white" />
                              <input type="text" id="cfg-footer-text-hex-side" maxlength="7" value="\${primaryState.footer_text_color || '#ffffff'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Label Footer 2 (Tampil saat aktif) -->
                      \${(() => {
                        const isFooter2Active = Boolean(primaryState.card_footer_2_text && primaryState.card_footer_2_text.trim());
                        return \`
                          <div id="container-card-footer-2" class="\${isFooter2Active ? 'space-y-2 pt-2 border-t border-slate-100' : 'hidden'}">
                            <div>
                              <div class="flex items-center justify-between mb-0.5">
                                <label for="input-card-footer-2-text-side" class="block text-[11px] font-semibold text-slate-700">Label Footer 2 (Opsional)</label>
                                <div class="flex items-center gap-2">
                                  <span id="footer-2-text-char-count-side" class="text-[9px] font-mono text-slate-400 font-normal">\${getUnicodeLength(primaryState.card_footer_2_text)}/32</span>
                                  <button type="button" id="btn-remove-card-footer-2" class="text-slate-400 hover:text-red-500 p-0.5 rounded transition cursor-pointer" title="Hapus Label Footer 2">
                                    <i class="bi bi-trash3 text-xs"></i>
                                  </button>
                                </div>
                              </div>
                              <div class="relative w-full clean-datalist-wrapper">
                                <input type="text" id="input-card-footer-2-text-side" list="footer-texts-history-list" data-datalist-id="footer-texts-history-list" autocomplete="off" placeholder="Pilih/Input" maxlength="100" value="\${escapeHtml(primaryState.card_footer_2_text || '')}" class="clean-datalist-input w-full px-2.5 pr-8 py-1.5 text-xs rounded-md border border-slate-200 focus:border-[var(--color-primary)] outline-none bg-white font-normal" />
                              </div>
                              <div class="text-[10px] text-slate-400 font-normal mt-0.5">Minimal 1 – Maksimal 32 karakter</div>
                              <div id="error-card-footer-2-text-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>
                            </div>
                            <div class="grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1fr)] max-[350px]:grid-cols-1 gap-2">
                              <!-- Ikon Footer 2 -->
                              <div>
                                <label class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Ikon</label>
                                <div class="relative" id="container-footer-2-icon-picker-side">
                                  <button type="button" id="btn-footer-2-icon-picker-side" aria-haspopup="true" aria-expanded="false" class="w-14 h-7 px-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs font-normal text-slate-700 transition cursor-pointer select-none" title="Pilih Ikon Footer 2">
                                    <span id="preview-footer-2-icon-side" class="flex items-center justify-center shrink-0">
                                      \${(primaryState.footer_2_badge_icon && primaryState.footer_2_badge_icon !== 'none') ? renderFooterBadgeIconHtml(primaryState.footer_2_badge_icon, 'w-3.5 h-3.5') : \`<i class="bi bi-slash-circle text-slate-400 text-xs"></i>\`}
                                    </span>
                                    <i class="bi bi-chevron-down text-[10px] text-slate-400 shrink-0 ml-0.5"></i>
                                  </button>
                                  <div id="menu-footer-2-icon-picker-side" class="hidden absolute left-0 bottom-full mb-1 z-30 w-60 max-w-[calc(100vw-2.5rem)] p-2 bg-white rounded-lg shadow-xl border border-slate-200" role="menu">
                                    <div class="text-[10px] font-normal text-slate-500 mb-1.5 px-0.5 flex items-center justify-between">
                                      <span>Pilih Ikon</span>
                                      <span class="text-[9px] font-normal text-slate-400">\${FOOTER_ICONS_CATALOG.length} ikon</span>
                                    </div>
                                    <div class="max-h-56 overflow-y-auto p-0.5" id="grid-footer-2-icon-picker-side">
                                      \${renderFooterIconGridHtml(getEffectiveFooterIconId(primaryState.card_footer_2_text, primaryState.footer_2_badge_icon, 'minus'), 'footer-2-side', getEffectiveFooterIconId(primaryState.card_footer_text, primaryState.footer_badge_icon, 'truck'))}
                                    </div>
                                    <div id="notice-footer-2-icon-picker-side" class="hidden text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-1 mt-1.5 font-normal">Digunakan pada footer lainnya.</div>
                                  </div>
                                </div>
                              </div>
                              <!-- Warna Latar Footer 2 -->
                              <div class="min-w-0">
                                <label for="cfg-footer-2-bg-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Latar</label>
                                <div class="flex items-center gap-1.5">
                                  <input type="color" id="cfg-footer-2-bg-color-side" value="\${primaryState.footer_2_bg_color || '#2563eb'}" class="w-7 h-7 p-0.5 rounded border border-slate-200 cursor-pointer shrink-0 bg-white" />
                                  <input type="text" id="cfg-footer-2-bg-hex-side" maxlength="7" value="\${primaryState.footer_2_bg_color || '#2563eb'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />
                                </div>
                              </div>
                              <!-- Warna Teks Footer 2 -->
                              <div class="min-w-0">
                                <label for="cfg-footer-2-text-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Teks</label>
                                <div class="flex items-center gap-1.5">
                                  <input type="color" id="cfg-footer-2-text-color-side" value="\${primaryState.footer_2_text_color || '#ffffff'}" class="w-7 h-7 p-0.5 rounded border border-slate-200 cursor-pointer shrink-0 bg-white" />
                                  <input type="text" id="cfg-footer-2-text-hex-side" maxlength="7" value="\${primaryState.footer_2_text_color || '#ffffff'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />
                                </div>
                              </div>
                            </div>
                            <div id="error-card-footer-2-icon-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>
                          </div>

                          <!-- Tombol Tambah Label Footer -->
                          <div id="wrapper-btn-add-card-footer-2" class="\${isFooter2Active ? 'hidden' : ''}">
                            <button type="button" id="btn-add-card-footer-2" class="w-full py-2 px-3 border border-dashed border-slate-300 hover:border-[var(--color-primary)] text-slate-600 hover:text-[var(--color-primary)] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer select-none bg-slate-50/50 hover:bg-emerald-50/30">
                              <i class="bi bi-plus-lg text-xs"></i>
                              <span>Tambah Label Footer</span>
                            </button>
                          </div>
                        \`;
                      })()}
                    </div>

                <!-- Input 3 di Card 2: Rating Produk -->`;

const secStartIndex = pf.indexOf(oldSectionStart);
const secEndIndex = pf.indexOf(oldSectionEnd);
pf = pf.substring(0, secStartIndex) + newFootersMarkup + pf.substring(secEndIndex + oldSectionEnd.length);

// G. Update loadCardConfigInputs icon previews to use renderFooterBadgeIconHtml
const oldLoadF1Icon = `      const f1IconVal = primaryState.footer_badge_icon || 'truck';
      ['preview-footer-icon-side', 'preview-footer-icon-mob'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = f1IconVal === 'none'
          ? '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>'
          : \`<i data-lucide="\${escapeHtml(f1IconVal)}" class="w-3.5 h-3.5"></i>\`;
      });`;

const newLoadF1Icon = `      const f1IconVal = primaryState.footer_badge_icon || 'truck';
      ['preview-footer-icon-side', 'preview-footer-icon-mob'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = f1IconVal === 'none'
          ? '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>'
          : renderFooterBadgeIconHtml(f1IconVal, 'w-3.5 h-3.5');
      });`;

pf = pf.replace(oldLoadF1Icon, newLoadF1Icon);

const oldLoadF2Icon = `      const f2IconVal = primaryState.footer_2_badge_icon || 'minus';
      ['preview-footer-2-icon-side', 'preview-footer-2-icon-mob'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = f2IconVal === 'none'
          ? '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>'
          : \`<i data-lucide="\${escapeHtml(f2IconVal)}" class="w-3.5 h-3.5"></i>\`;
      });`;

const newLoadF2Icon = `      const f2IconVal = primaryState.footer_2_badge_icon || 'minus';
      ['preview-footer-2-icon-side', 'preview-footer-2-icon-mob'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = f2IconVal === 'none'
          ? '<i class="bi bi-slash-circle text-slate-400 text-xs"></i>'
          : renderFooterBadgeIconHtml(f2IconVal, 'w-3.5 h-3.5');
      });`;

pf = pf.replace(oldLoadF2Icon, newLoadF2Icon);

// H. Update live preview card rendering for Footer 1 and Footer 2 icons to use renderFooterBadgeIconHtml
const oldLiveF1Icon = `\${(hasUserFooter1 && footerIcon && footerIcon !== 'none') ? \`<i data-lucide="\${escapeHtml(footerIcon)}" class="w-3.5 h-3.5 shrink-0"></i>\` : ''}`;
const newLiveF1Icon = `\${(hasUserFooter1 && footerIcon && footerIcon !== 'none') ? renderFooterBadgeIconHtml(footerIcon, 'w-3.5 h-3.5 shrink-0') : ''}`;
pf = pf.replace(oldLiveF1Icon, newLiveF1Icon);

const oldLiveF2Icon = `\${(hasUserFooter2 && footer2Icon && footer2Icon !== 'none') ? \`<i data-lucide="\${escapeHtml(footer2Icon)}" class="w-3.5 h-3.5 shrink-0"></i>\` : ''}`;
const newLiveF2Icon = `\${(hasUserFooter2 && footer2Icon && footer2Icon !== 'none') ? renderFooterBadgeIconHtml(footer2Icon, 'w-3.5 h-3.5 shrink-0') : ''}`;
pf = pf.replace(oldLiveF2Icon, newLiveF2Icon);

// I. Update handleF1Input and handleF2Input and syncF2Str
const oldHandleF1 = `    [inpF1Text, inpF1TextSide, inpF1TextMob].forEach(el => {
      if (el) {
        const handleF1Input = e => {
          syncF1Str(e.target.value);
        };`;

const newHandleF1 = `    [inpF1Text, inpF1TextSide, inpF1TextMob].forEach(el => {
      if (el) {
        const handleF1Input = e => {
          let val = e.target.value;
          if (getUnicodeLength(val) > 32) {
            val = truncateTo32Graphemes(val);
            e.target.value = val;
          }
          syncF1Str(val);
        };`;

pf = pf.replace(oldHandleF1, newHandleF1);

const oldHandleF2 = `    [inpF2Text, inpF2TextSide, inpF2TextMob].forEach(el => {
      if (el) {
        const handleF2Input = e => {
          syncF2Str(e.target.value);
        };`;

const newHandleF2 = `    [inpF2Text, inpF2TextSide, inpF2TextMob].forEach(el => {
      if (el) {
        const handleF2Input = e => {
          let val = e.target.value;
          if (getUnicodeLength(val) > 32) {
            val = truncateTo32Graphemes(val);
            e.target.value = val;
          }
          syncF2Str(val);
        };`;

pf = pf.replace(oldHandleF2, newHandleF2);

// J. Ensure syncF2Str calls updateProductCardLivePreview()
const oldSyncF2End = `      updateFooterCharCounter(inpF2TextSide, document.getElementById('footer-2-text-char-count-side'));
      updateFooterCharCounter(inpF2TextMob, document.getElementById('footer-2-text-char-count-mob'));
      syncFooterControlsUI();
      syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
    };`;

const newSyncF2End = `      updateFooterCharCounter(inpF2TextSide, document.getElementById('footer-2-text-char-count-side'));
      updateFooterCharCounter(inpF2TextMob, document.getElementById('footer-2-text-char-count-mob'));
      syncFooterControlsUI();
      syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
      updateProductCardLivePreview();
    };`;

pf = pf.replace(oldSyncF2End, newSyncF2End);

fs.writeFileSync('js/product-form.js', pf, 'utf8');
console.log('Successfully updated js/product-form.js');

// 2. UPDATE js/buyer-store.js
let bs = fs.readFileSync('js/buyer-store.js', 'utf8');

const oldBsFooterIcons = `    // Helper normalisasi & resolusi ikon efektif footer (ikon tidak dirender jika teks kosong)
    const resolveEffectiveFooterIcon = (rawText, rawIcon, fallbackIcon) => {
      if (!String(rawText ?? '').trim()) return 'none';
      if (rawIcon === null || rawIcon === undefined) return fallbackIcon;
      let cleaned = String(rawIcon).trim().toLowerCase().replace(/^lucide:/, '').replace(/^bi-/, '');
      if (!cleaned || cleaned === 'none' || cleaned === 'ban' || cleaned === 'tanpa-ikon') return 'none';
      if (cleaned === 'check') cleaned = 'check-circle';
      return cleaned;
    };`;

const newBsFooterIcons = `    // Helper normalisasi & resolusi ikon efektif footer (ikon tidak dirender jika teks kosong)
    const resolveEffectiveFooterIcon = (rawText, rawIcon, fallbackIcon) => {
      if (!String(rawText ?? '').trim()) return 'none';
      if (rawIcon === null || rawIcon === undefined) return fallbackIcon;
      let cleaned = String(rawIcon).trim().toLowerCase().replace(/^lucide:/, '');
      if (!cleaned || cleaned === 'none' || cleaned === 'ban' || cleaned === 'tanpa-ikon') return 'none';
      if (cleaned === 'check') cleaned = 'check-circle';
      if (cleaned.startsWith('bi-')) cleaned = cleaned.replace(/^bi-/, '');
      return cleaned;
    };

    const renderFooterBadgeIconHtml = (iconId, extraClass = 'w-3.5 h-3.5 shrink-0') => {
      if (!iconId || iconId === 'none' || iconId === 'ban' || iconId === 'tanpa-ikon') return '';
      let clean = String(iconId).trim().toLowerCase().replace(/^lucide:/, '');
      if (clean.startsWith('bi-') || clean.endsWith('-fill') || clean.includes('-fill-')) {
        const biClass = clean.startsWith('bi-') ? clean : \`bi-\${clean}\`;
        return \`<i class="bi \${biClass} \${extraClass}"></i>\`;
      }
      return \`<i data-lucide="\${escapeHtml(clean)}" class="\${extraClass}"></i>\`;
    };`;

bs = bs.replace(oldBsFooterIcons, newBsFooterIcons);

const oldBsF1Render = `\${(footer1Icon && footer1Icon !== 'none') ? \`<i data-lucide="\${escapeHtml(footer1Icon)}" class="w-3.5 h-3.5 shrink-0"></i>\` : ''}`;
const newBsF1Render = `\${(footer1Icon && footer1Icon !== 'none') ? renderFooterBadgeIconHtml(footer1Icon, 'w-3.5 h-3.5 shrink-0') : ''}`;
bs = bs.replace(oldBsF1Render, newBsF1Render);

const oldBsF2Render = `\${(footer2Icon && footer2Icon !== 'none') ? \`<i data-lucide="\${escapeHtml(footer2Icon)}" class="w-3.5 h-3.5 shrink-0"></i>\` : ''}`;
const newBsF2Render = `\${(footer2Icon && footer2Icon !== 'none') ? renderFooterBadgeIconHtml(footer2Icon, 'w-3.5 h-3.5 shrink-0') : ''}`;
bs = bs.replace(oldBsF2Render, newBsF2Render);

fs.writeFileSync('js/buyer-store.js', bs, 'utf8');
console.log('Successfully updated js/buyer-store.js');
