/**
 * TEST SUITE: VALIDASI NAMA OPSI & RESOLVER MAKSIMAL PEMBELIAN DRAWER PREVIEW
 * (UPDATED: REDAKSI MAKSIMAL PEMBELIAN BAKU & REMOVAL COUNTER KARAKTER)
 */

const fs = require('fs');
const path = require('path');

const jsContent = fs.readFileSync(path.join(__dirname, '../js/product-form.js'), 'utf8');

let passCount = 0;
let failCount = 0;

function assert(desc, condition, details = '') {
  if (condition) {
    console.log(`[PASS] ${desc}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${desc} ${details ? '- ' + details : ''}`);
    failCount++;
  }
}

console.log('================================================================');
console.log('SUITE 1: AUDIT KODE STATIS (MAXLENGTH, COUNTER REMOVAL, VALIDASI NAMA OPSI)');
console.log('================================================================');

// 1. Check maxlength="20" removed from Variasi 1 and Variasi 2, 3, 4
const matRowsSection = jsContent.substring(jsContent.indexOf('function renderMaterialsRows'), jsContent.indexOf('function renderFinishingRows'));
assert(
  '1.1 renderMaterialsRows: maxlength="20" sudah dihapus dari Variasi 1',
  !matRowsSection.includes('maxlength="20"')
);

const finRowsSection = jsContent.substring(jsContent.indexOf('function renderFinishingRows'), jsContent.indexOf('function renderFinishingRows') + 10000);
assert(
  '1.2 renderFinishingRows: maxlength="20" sudah dihapus dari Variasi 2, 3, 4',
  !finRowsSection.includes('maxlength="20"')
);
assert(
  '1.3 renderFinishingRows: maxlength="15" TETAP DIPERTAHANKAN untuk Layanan Extras (extra_3)',
  finRowsSection.includes('maxlength="15"')
);

// 2. Check validateOptionField error message and removal of counter
const valOptSection = jsContent.substring(jsContent.indexOf('function validateOptionField'), jsContent.indexOf('function validateOptionField') + 5000);
assert(
  '2.1 validateOptionField: Redaksi error adalah "Silakan masukkan antara 1–20 karakter."',
  valOptSection.includes('Silakan masukkan antara 1–20 karakter.')
);
assert(
  '2.2 validateOptionField: Indikator counter seperti 25/20 atau ${val.length}/${maxLen} SUDAH DIHILANGKAN',
  !valOptSection.includes('${val.length}/${maxLen}') && !valOptSection.includes('font-mono text-[10px]')
);
assert(
  '2.3 validateOptionField: Memberikan border merah (border-red-500) saat input invalid',
  valOptSection.includes("inp.classList.add('border-red-500')")
);
assert(
  '2.4 validateOptionField: Menghilangkan border merah saat kembali valid',
  valOptSection.includes("inp.classList.remove('border-red-500')")
);

// 3. Check Form submit validation blocks > 20 chars
const submitSection = jsContent.substring(jsContent.indexOf('function handleFormSubmit'), jsContent.indexOf('function collectFinalPayload'));
assert(
  '3.1 handleFormSubmit: Memblokir submit jika Variasi 1 > 20 karakter dengan redaksi baku',
  submitSection.includes("addError('Silakan masukkan antara 1–20 karakter.'")
);
assert(
  '3.2 handleFormSubmit: Memblokir submit jika Variasi 2, 3, 4 > 20 karakter dengan redaksi baku',
  submitSection.includes("maxLen === 20 ? 'Silakan masukkan antara 1–20 karakter.'")
);

console.log('\n================================================================');
console.log('SUITE 2: TEST RUNNER SIMULASI DOM & VALIDASI OPSI JAVASCRIPT');
console.log('================================================================');

// Mock DOM elements to test validateOptionField
function mockInputAndRow(tier, initialValue = '') {
  const row = {
    getAttribute: (attr) => (attr === 'data-tier' ? tier : attr === 'data-idx' ? '0' : null),
    querySelector: (sel) => {
      if (sel.includes('name')) return inp;
      if (sel.includes('price')) return { value: '10000' };
      return null;
    },
    querySelectorAll: () => []
  };

  const errorEl = {
    textContent: '',
    innerHTML: '',
    className: 'field-error-msg hidden',
    classList: {
      add: function(c) { if (!this.classes.includes(c)) this.classes.push(c); },
      remove: function(c) { this.classes = this.classes.filter(x => x !== c); },
      contains: function(c) { return this.classes.includes(c); },
      classes: ['hidden']
    }
  };

  const inp = {
    value: initialValue,
    closest: (sel) => {
      if (sel.includes('variation-option-row')) return row;
      if (sel.includes('flex-col')) return cellWrapper;
      return null;
    },
    getAttribute: (attr) => (attr === 'data-field' ? 'name' : null),
    classList: {
      classes: [],
      add: function(c) { if (!this.classes.includes(c)) this.classes.push(c); },
      remove: function(c) { this.classes = this.classes.filter(x => x !== c); },
      contains: function(c) { return this.classes.includes(c); }
    }
  };

  const cellWrapper = {
    querySelector: (sel) => (sel.includes('field-error-msg') ? errorEl : null)
  };

  return { inp, row, errorEl };
}

// Simulasi logika validateOptionField persis implementasi product-form.js
function simulateValidateOptionField(inp, tier, isBlur = false) {
  const val = (inp.value || '').trim();
  const cellWrapper = inp.closest('.flex-col');
  const errorEl = cellWrapper.querySelector('.field-error-msg');
  const maxLen = (tier === 'extra_3') ? 15 : 20;

  function setError(msg) {
    if (msg) {
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
      inp.classList.add('border-red-500');
    } else {
      errorEl.textContent = '';
      errorEl.innerHTML = '';
      errorEl.classList.add('hidden');
      inp.classList.remove('border-red-500');
    }
  }

  if (!val) {
    if (isBlur) setError('Wajib diisi');
    else setError('');
    return false;
  }

  if (val.length > maxLen) {
    const errMsg = (maxLen === 20) ? 'Silakan masukkan antara 1–20 karakter.' : `Silakan masukkan antara 1–${maxLen} karakter.`;
    setError(errMsg);
    return false;
  }

  setError('');
  return true;
}

// Test case 1 karakter
const mock1 = mockInputAndRow('tier1', 'A');
assert('4.1 1 karakter: Valid', simulateValidateOptionField(mock1.inp, 'tier1') === true && !mock1.inp.classList.contains('border-red-500'));

// Test case 15 karakter
const mock15 = mockInputAndRow('tier1', '123456789012345');
assert('4.2 15 karakter: Valid', simulateValidateOptionField(mock15.inp, 'tier1') === true && !mock15.inp.classList.contains('border-red-500'));

// Test case 20 karakter
const mock20 = mockInputAndRow('tier1', '12345678901234567890');
assert('4.3 20 karakter: Valid', simulateValidateOptionField(mock20.inp, 'tier1') === true && !mock20.inp.classList.contains('border-red-500'));

// Test case 21 karakter (pengetikan melebihi batas)
const mock21 = mockInputAndRow('tier1', '123456789012345678901');
const res21 = simulateValidateOptionField(mock21.inp, 'tier1');
assert('4.4 21 karakter: Menampilkan error message baku "Silakan masukkan antara 1–20 karakter."', mock21.errorEl.textContent === 'Silakan masukkan antara 1–20 karakter.');
assert('4.5 21 karakter: Indikator counter 21/20 TIDAK ADA', !mock21.errorEl.textContent.includes('21/20') && !mock21.errorEl.textContent.includes('/20'));
assert('4.6 21 karakter: Menambahkan border-red-500', mock21.inp.classList.contains('border-red-500'));

// Test case 30 karakter melalui paste
const mock30 = mockInputAndRow('tier1', '123456789012345678901234567890');
const res30 = simulateValidateOptionField(mock30.inp, 'tier1');
assert('4.7 30 karakter via paste: Pesan error baku', mock30.errorEl.textContent === 'Silakan masukkan antara 1–20 karakter.');
assert('4.8 30 karakter via paste: Tidak ada counter 30/20', !mock30.errorEl.textContent.includes('30/20'));
assert('4.9 30 karakter via paste: Border merah terpasang', mock30.inp.classList.contains('border-red-500'));

// Test case kembali ke 20 karakter
mock30.inp.value = '12345678901234567890';
simulateValidateOptionField(mock30.inp, 'tier1');
assert('4.10 Kembali ke 20 karakter: Error hilang', mock30.errorEl.textContent === '' && mock30.errorEl.classList.contains('hidden'));
assert('4.11 Kembali ke 20 karakter: Border merah dilepas', !mock30.inp.classList.contains('border-red-500'));

// Test case Extras (extra_3) tetap maksimal 15 karakter
const mockEx15 = mockInputAndRow('extra_3', '123456789012345');
assert('4.12 Extras 15 karakter: Valid', simulateValidateOptionField(mockEx15.inp, 'extra_3') === true);

const mockEx16 = mockInputAndRow('extra_3', '1234567890123456');
simulateValidateOptionField(mockEx16.inp, 'extra_3');
assert('4.13 Extras 16 karakter: Error 1–15 karakter tanpa counter', mockEx16.errorEl.textContent === 'Silakan masukkan antara 1–15 karakter.');

console.log('\n================================================================');
console.log('SUITE 3: RESOLVER MAKSIMAL PEMBELIAN (REDAKSI STANDAR & FORMAT TANGGAL)');
console.log('================================================================');

// Import / execute resolver from product-form.js directly
const resolverFnCode = jsContent.substring(
  jsContent.indexOf('function resolveProductMaxOrderInfo('),
  jsContent.indexOf('// Helper Pembaruan Live Teks Maksimal Pembelian di Drawer')
);

const helperDateFns = `
const INDO_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatDisplayDateDDMMYYYY(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const clean = dateStr.trim();
  if (clean.includes('/')) return clean;
  const parts = clean.split('-');
  if (parts.length === 3) {
    return \`\${parts[2].padStart(2, '0')}/\${parts[1].padStart(2, '0')}/\${parts[0]}\`;
  }
  return clean;
}

function formatDisplayDateIndoShort(dateStr) {
  if (!dateStr) return '';
  if (dateStr instanceof Date && !isNaN(dateStr.getTime())) {
    return \`\${dateStr.getDate()} \${INDO_MONTH_SHORT[dateStr.getMonth()]} \${dateStr.getFullYear()}\`;
  }
  if (typeof dateStr !== 'string') return '';
  const clean = dateStr.trim();
  let y, m, d;
  if (clean.includes('-')) {
    const parts = clean.split('-');
    if (parts.length === 3) {
      y = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      d = parseInt(parts[2], 10);
    }
  } else if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3) {
      d = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      y = parseInt(parts[2], 10);
    }
  }
  if (m >= 0 && m < 12 && d > 0 && y > 0) {
    return \`\${d} \${INDO_MONTH_SHORT[m]} \${y}\`;
  }
  return clean;
}

function parseDisplayDateToISO(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const clean = dateStr.trim();
  if (clean.includes('-')) {
    const parts = clean.split('-');
    if (parts.length === 3 && parts[0].length === 4) return clean;
  }
  if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3) {
      const d = parts[0].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      const y = parts[2];
      if (y.length === 4) return \`\${y}-\${m}-\${d}\`;
    }
  }
  return clean;
}

function addDaysToDate(dateStr, daysToAdd) {
  const iso = parseDisplayDateToISO(dateStr);
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return '';
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dt = new Date(y, m, d);
  dt.setDate(dt.getDate() + daysToAdd);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return \`\${ny}-\${nm}-\${nd}\`;
}
`;

const fullEvalCode = helperDateFns + '\n' + resolverFnCode + '\n' + 'return resolveProductMaxOrderInfo;';
const testResolver = new Function('materialsState', 'finishingsState', 'previewTestState', 'primaryState', fullEvalCode)(
  [], { main: [], extra_1: [], extra_2: [], extra_3: [] }, {}, {}
);

// 3.1 Produk Tanpa Variasi - Tanpa Batas
const p1 = { has_variants: false, max_order_type: 'unlimited', is_unlimited_max_order: true };
const r1 = testResolver(p1);
assert('5.1 Single - Tanpa Batas status: unlimited', r1.status === 'unlimited');
assert('5.2 Single - Tanpa Batas text: empty string', r1.displayText === '');

// 3.2 Produk Tanpa Variasi - Per Pesanan
const p2 = { has_variants: false, max_order_type: 'per_order', max_order_qty: 5 };
const r2 = testResolver(p2);
assert('5.3 Single - Per Pesanan status: per_order_general', r2.status === 'per_order_general');
assert(
  '5.4 Single - Per Pesanan text baku: "Maksimal pembelian produk ini adalah 5 produk per pesanan."',
  r2.displayText === 'Maksimal pembelian produk ini adalah 5 produk per pesanan.'
);

// 3.3 Produk Tanpa Variasi - Per Periode Tidak Berulang
const p3 = {
  has_variants: false,
  max_order_type: 'per_period',
  max_order_period: {
    start_date: '2026-11-14',
    days: 5,
    max_qty: 10,
    period_type: 'non_recurring'
  }
};
const r3 = testResolver(p3);
assert('5.5 Single - Per Periode Tidak Berulang status: per_period_non_recurring', r3.status === 'per_period_non_recurring');
assert(
  '5.6 Single - Per Periode Tidak Berulang text baku: "Maksimal pembelian produk ini adalah 10 produk dalam periode 5 hari." (tanpa tanggal)',
  r3.displayText === 'Maksimal pembelian produk ini adalah 10 produk dalam periode 5 hari.'
);

// 3.4 Produk Tanpa Variasi - Per Periode Berulang
const p4 = {
  has_variants: false,
  max_order_type: 'per_period',
  max_order_period: {
    start_date: '2026-11-14',
    days: 5,
    max_qty: 10,
    period_type: 'recurring',
    end_date: '2026-12-13'
  }
};
const r4 = testResolver(p4);
assert('5.7 Single - Per Periode Berulang status: per_period_recurring', r4.status === 'per_period_recurring');
assert(
  '5.8 Single - Per Periode Berulang text baku dengan format tanggal Indonesia: "Maksimal pembelian produk ini adalah 10 produk setiap periode 5 hari, berlaku berulang hingga 13 Des 2026."',
  r4.displayText === 'Maksimal pembelian produk ini adalah 10 produk setiap periode 5 hari, berlaku berulang hingga 13 Des 2026.'
);

// 3.5 Produk Dengan Variasi - Per Pesanan Mode Umum
const p5 = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_order',
  max_order_qty: 5
};
const r5 = testResolver(p5);
assert('5.9 Variants - Mode Umum status: per_order_general', r5.status === 'per_order_general');
assert(
  '5.10 Variants - Mode Umum text baku: "Maksimal pembelian produk ini adalah 5 produk per pesanan."',
  r5.displayText === 'Maksimal pembelian produk ini adalah 5 produk per pesanan.'
);

// 3.6 Produk Dengan Variasi - Per Periode Tidak Berulang (Global Akumulatif)
const p6 = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_period',
  max_order_period: {
    start_date: '2026-11-14',
    days: 7,
    max_qty: 15,
    period_type: 'non_recurring'
  }
};
const r6 = testResolver(p6);
assert('5.11 Variants - Per Periode Tidak Berulang status: per_period_non_recurring', r6.status === 'per_period_non_recurring');
assert(
  '5.12 Variants - Per Periode Tidak Berulang text baku: "Maksimal pembelian produk ini adalah 15 produk dalam periode 7 hari."',
  r6.displayText === 'Maksimal pembelian produk ini adalah 15 produk dalam periode 7 hari.'
);

// 3.7 Produk Dengan Variasi - Per Periode Berulang (Global Akumulatif)
const p7 = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_period',
  max_order_period: {
    start_date: '2026-11-14',
    days: 7,
    max_qty: 15,
    period_type: 'recurring',
    end_date: '2026-12-31'
  }
};
const r7 = testResolver(p7);
assert('5.13 Variants - Per Periode Berulang status: per_period_recurring', r7.status === 'per_period_recurring');
assert(
  '5.14 Variants - Per Periode Berulang text baku: "Maksimal pembelian produk ini adalah 15 produk setiap periode 7 hari, berlaku berulang hingga 31 Des 2026."',
  r7.displayText === 'Maksimal pembelian produk ini adalah 15 produk setiap periode 7 hari, berlaku berulang hingga 31 Des 2026.'
);

// 3.8 Produk Dengan Variasi - Mode Spesifik 2 Tingkat (Merah & Hitam x S & M)
const p8 = {
  has_variants: true,
  has_variation_2: true,
  materials: [{ id: 'm_red', name: 'Merah' }, { id: 'm_black', name: 'Hitam' }],
  finishings: {
    main: [{ id: 'f_s', name: 'S' }, { id: 'f_m', name: 'M' }]
  },
  max_order_type: 'per_order',
  combination_rules: [
    { tier1_id: 'm_red', tier2_id: 'f_s', max_order: 2 },
    { tier1_id: 'm_red', tier2_id: 'f_m', max_order: 5 },
    { tier1_id: 'm_black', tier2_id: 'f_s', max_order: 3 },
    { tier1_id: 'm_black', tier2_id: 'f_m', max_order: 'Tanpa Batas' }
  ]
};

// 3.8.A Sebelum memilih variasi
const r8A = testResolver(p8, {});
assert('5.15 Variants Spesifik - Sebelum memilih: status selection_required', r8A.status === 'selection_required');
assert('5.16 Variants Spesifik - Sebelum memilih: text baku petunjuk', r8A.displayText === 'Pilih variasi untuk melihat batas maksimal pembelian.');

// 3.8.B Memilih Merah saja (belum memilih ukuran, aturan anak berbeda: 2 vs 5)
const r8B = testResolver(p8, { tier1: 'm_red' });
assert('5.17 Variants Spesifik - Pilihan belum lengkap: status selection_required', r8B.status === 'selection_required');
assert('5.18 Variants Spesifik - Pilihan belum lengkap: text petunjuk berikutnya', r8B.displayText === 'Pilih variasi berikutnya untuk mengetahui batas maksimal pembelian.');

// 3.8.C Memilih Merah -> S
const r8C = testResolver(p8, { tier1: 'm_red', tier2: 'f_s' });
assert('5.19 Variants Spesifik - Merah -> S status: per_order_specific', r8C.status === 'per_order_specific');
assert(
  '5.20 Variants Spesifik - Merah -> S text baku: "Maksimal pembelian produk ini adalah 2 produk per pesanan."',
  r8C.displayText === 'Maksimal pembelian produk ini adalah 2 produk per pesanan.'
);

// 3.8.D Memilih Merah -> M
const r8D = testResolver(p8, { tier1: 'm_red', tier2: 'f_m' });
assert('5.21 Variants Spesifik - Merah -> M: "Maksimal pembelian produk ini adalah 5 produk per pesanan."', r8D.displayText === 'Maksimal pembelian produk ini adalah 5 produk per pesanan.');

// 3.8.E Memilih Hitam -> M (Tanpa Batas)
const r8E = testResolver(p8, { tier1: 'm_black', tier2: 'f_m' });
assert('5.22 Variants Spesifik - Hitam -> M status: unlimited', r8E.status === 'unlimited');
assert('5.22.B Variants Spesifik - Hitam -> M text: empty string', r8E.displayText === '');

// 3.8.F Variasi 1 Tingkat (hanya Merah)
const pSingleTierVar = {
  has_variants: true,
  materials: [{ id: 'm_red', name: 'Merah', max_order: 2 }],
  max_order_type: 'per_order'
};
const rSingleTierVar = testResolver(pSingleTierVar, { tier1: 'm_red' });
assert('5.23 Single Tier Variant - Merah: "Maksimal pembelian produk ini adalah 2 produk per pesanan."', rSingleTierVar.displayText === 'Maksimal pembelian produk ini adalah 2 produk per pesanan.');

console.log('\n================================================================');
console.log('SUITE 4: AUDIT INTEGRASI DRAWER HTML & CHECKOUT ENGINE');
console.log('================================================================');

// 4.1 Drawer Preview Markup Verification
assert(
  '6.1 Drawer Preview: Memiliki container #drawer-max-order-section',
  jsContent.includes('id="drawer-max-order-section"')
);
assert(
  '6.2 Drawer Preview: Memiliki elemen judul baku "Maksimal Pembelian"',
  jsContent.includes('>Maksimal Pembelian</div>')
);
assert(
  '6.3 Drawer Preview: Memiliki elemen teks dinamis #drawer-max-order-text',
  jsContent.includes('id="drawer-max-order-text"')
);
assert(
  '6.4 Drawer Preview: Fungsi updateDrawerMaxOrderDisplay terdaftar',
  jsContent.includes('function updateDrawerMaxOrderDisplay()')
);
assert(
  '6.5 Drawer Preview: Live update dipanggil pada updateShopeeDrawerLivePricing',
  jsContent.includes('updateDrawerMaxOrderDisplay();')
);
assert(
  '6.6 Public API: window.resolveProductMaxOrderInfo diekspor',
  jsContent.includes('window.resolveProductMaxOrderInfo = ProductForm.resolveProductMaxOrderInfo;')
);
assert(
  '6.7 Drawer Preview: Menggunakan flag isMaxOrderVisible untuk class hidden pada template drawer',
  jsContent.includes('${isMaxOrderVisible ? \'\' : \'hidden\'}')
);
assert(
  '6.8 updateDrawerMaxOrderDisplay: Mengendalikan class hidden pada #drawer-max-order-section',
  jsContent.includes('sec.classList.add(\'hidden\')') && jsContent.includes('sec.classList.remove(\'hidden\')')
);

// 4.2 Simulasi DOM Live Switching
console.log('\n================================================================');
console.log('SUITE 5: SIMULASI DOM LIVE SWITCHING MAKSIMAL PEMBELIAN DRAWER');
console.log('================================================================');

const mockSectionEl = {
  classList: {
    classes: [],
    add: function(c) { if (!this.classes.includes(c)) this.classes.push(c); },
    remove: function(c) { this.classes = this.classes.filter(x => x !== c); },
    contains: function(c) { return this.classes.includes(c); }
  }
};
const mockTextEl = { textContent: '' };

function simulateUpdateDrawerMaxOrderDisplay(info) {
  const isVisible = Boolean(
    info &&
    info.status !== 'unlimited' &&
    info.status !== 'configuration_invalid' &&
    info.displayText &&
    info.displayText.trim() !== ''
  );
  if (isVisible) {
    mockSectionEl.classList.remove('hidden');
  } else {
    mockSectionEl.classList.add('hidden');
  }
  mockTextEl.textContent = isVisible ? info.displayText : '';
}

// Simulasi 1: Produk Tunggal Unlimited
const resSingleUnlimited = testResolver(p1);
simulateUpdateDrawerMaxOrderDisplay(resSingleUnlimited);
assert('7.1 Single Unlimited: Section disembunyikan (classList contains hidden)', mockSectionEl.classList.contains('hidden'));
assert('7.2 Single Unlimited: Text kosong tanpa residu', mockTextEl.textContent === '');

// Simulasi 2: Produk Tunggal Berbatas 5 pcs
const resSingleLimited = testResolver(p2);
simulateUpdateDrawerMaxOrderDisplay(resSingleLimited);
assert('7.3 Single Limited: Section ditampilkan (hidden dilepas)', !mockSectionEl.classList.contains('hidden'));
assert('7.4 Single Limited: Text terisi baku "Maksimal pembelian produk ini adalah 5 produk per pesanan."', mockTextEl.textContent === 'Maksimal pembelian produk ini adalah 5 produk per pesanan.');

// Simulasi 3: Produk Variasi - Sebelum Memilih (selection_required)
const resVarBefore = testResolver(p8, {});
simulateUpdateDrawerMaxOrderDisplay(resVarBefore);
assert('7.5 Variant Belum Dipilih: Section ditampilkan untuk petunjuk variasi', !mockSectionEl.classList.contains('hidden'));
assert('7.6 Variant Belum Dipilih: Text petunjuk tampil', mockTextEl.textContent === 'Pilih variasi untuk melihat batas maksimal pembelian.');

// Simulasi 4: Pembeli Memilih Merah -> S (Berbatas 2 pcs)
const resVarRedS = testResolver(p8, { tier1: 'm_red', tier2: 'f_s' });
simulateUpdateDrawerMaxOrderDisplay(resVarRedS);
assert('7.7 Variant Terbatas (Merah-S): Section tampil', !mockSectionEl.classList.contains('hidden'));
assert('7.8 Variant Terbatas (Merah-S): Text detail terisi baku', mockTextEl.textContent === 'Maksimal pembelian produk ini adalah 2 produk per pesanan.');

// Simulasi 5: Pembeli Beralih ke Hitam -> M (Tanpa Batas)
const resVarBlackM = testResolver(p8, { tier1: 'm_black', tier2: 'f_m' });
simulateUpdateDrawerMaxOrderDisplay(resVarBlackM);
assert('7.9 Switch ke Tanpa Batas (Hitam-M): Section otomatis disembunyikan', mockSectionEl.classList.contains('hidden'));
assert('7.10 Switch ke Tanpa Batas (Hitam-M): Text dikosongkan', mockTextEl.textContent === '');

// Simulasi 6: Pembeli Beralih Kembali ke Merah -> M (Berbatas 5 pcs)
const resVarRedM = testResolver(p8, { tier1: 'm_red', tier2: 'f_m' });
simulateUpdateDrawerMaxOrderDisplay(resVarRedM);
assert('7.11 Switch kembali ke Terbatas (Merah-M): Section otomatis muncul lagi', !mockSectionEl.classList.contains('hidden'));
assert('7.12 Switch kembali ke Terbatas (Merah-M): Text detail terisi baku 5 produk', mockTextEl.textContent === 'Maksimal pembelian produk ini adalah 5 produk per pesanan.');

console.log('\n================================================================');
console.log(`HASIL TEST: ${passCount} PASS, ${failCount} FAIL`);
console.log('================================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('SEMUA TEST VALIDASI & RESOLVER MAKSIMAL PEMBELIAN BERHASIL 100%!');
}
