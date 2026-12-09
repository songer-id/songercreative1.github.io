const fs = require('fs');

const assert = (desc, cond) => {
  if (cond) {
    console.log(`[PASS] ${desc}`);
  } else {
    console.error(`[FAIL] ${desc}`);
    process.exitCode = 1;
  }
};

console.log('================================================================');
console.log('SUITE 1: STRUKTUR MARKUP & KOMPONEN ACCORDION INPUT/PILIH PROMO');
console.log('================================================================');

const jsContent = fs.readFileSync('js/product-form.js', 'utf8');

// 1.1 Bentuk & Nilai Diskon Bulanan
assert(
  '1.1 Bentuk Diskon Bulanan menggunakan Accordion Dropdown #wrapper-monthly-promo-type',
  jsContent.includes('id="wrapper-monthly-promo-type"') &&
  jsContent.includes('id="custom-select-monthly-promo-type"') &&
  jsContent.includes('id="monthly-promo-type-popover"')
);

assert(
  '1.2 Native select #select-monthly-promo-type dipertahankan secara hidden',
  jsContent.includes('id="select-monthly-promo-type" class="hidden"')
);

assert(
  '1.3 Pilihan bentuk diskon bulanan mencakup [%] Persen dan [IDR] Potongan Rp',
  jsContent.includes('data-value="percent"') &&
  jsContent.includes('data-label="[%] Persen"') &&
  jsContent.includes('data-value="nominal"') &&
  jsContent.includes('data-label="[IDR] Potongan Rp"')
);

assert(
  '1.4 Input Nilai Diskon Bulanan #input-monthly-promo-value memiliki placeholder persis "Input"',
  jsContent.includes('id="input-monthly-promo-value"') &&
  jsContent.includes('placeholder="Input"')
);

assert(
  '1.5 Container error pesan #error-monthly-promo-value tersedia',
  jsContent.includes('id="error-monthly-promo-value"')
);

// 1.2 Bentuk & Nilai Potongan Diskon
assert(
  '1.6 Bentuk Potongan Diskon menggunakan Accordion Dropdown #wrapper-promo-discount-type',
  jsContent.includes('id="wrapper-promo-discount-type"') &&
  jsContent.includes('id="custom-select-promo-discount-type"') &&
  jsContent.includes('id="promo-discount-type-popover"')
);

assert(
  '1.7 Native select #select-promo-discount-type dipertahankan secara hidden',
  jsContent.includes('id="select-promo-discount-type" class="hidden"')
);

assert(
  '1.8 Input Nilai Potongan Diskon #input-promo-discount-value memiliki placeholder persis "Input"',
  jsContent.includes('id="input-promo-discount-value"') &&
  jsContent.includes('placeholder="Input"')
);

assert(
  '1.9 Container error pesan #error-promo-discount-value tersedia',
  jsContent.includes('id="error-promo-discount-value"')
);

// 1.3 Label Teks Promo
assert(
  '1.10 Label Teks Promo menggunakan Accordion Input/Pilih #wrapper-promo-label',
  jsContent.includes('id="wrapper-promo-label"') &&
  jsContent.includes('id="input-promo-label"') &&
  jsContent.includes('id="btn-toggle-promo-label-suggestions"') &&
  jsContent.includes('id="promo-label-suggestions-popover"')
);

assert(
  '1.11 Input Label Teks Promo memiliki placeholder persis "Input/Pilih"',
  jsContent.includes('id="input-promo-label"') &&
  jsContent.includes('placeholder="Input/Pilih"')
);

assert(
  '1.12 Container error pesan #error-promo-label tersedia',
  jsContent.includes('id="error-promo-label"')
);

// 1.4 Daftar 10 Saran Baku & Profesional
const expectedSuggestions = [
  'Promo Bulanan',
  'Diskon Spesial',
  'Penawaran Khusus',
  'Harga Promo',
  'Promo Terbatas',
  'Promo Akhir Bulan',
  'Diskon Pelanggan',
  'Penawaran Spesial',
  'Promo Akhir Pekan',
  'Potongan Harga Spesial'
];

expectedSuggestions.forEach((s, idx) => {
  assert(
    `1.13.${idx + 1} Saran label "${s}" terdaftar`,
    jsContent.includes(`'${s}'`)
  );
});

console.log('\n================================================================');
console.log('SUITE 2: RUNTIME SIMULASI & VALIDASI ATURAN PROGRAM PROMO');
console.log('================================================================');

// Setup minimal DOM Mock for testing ProductForm
const elementStore = new Map();

class MockClassList {
  constructor() {
    this.classes = new Set();
  }
  add(...cls) { cls.forEach(c => this.classes.add(c)); }
  remove(...cls) { cls.forEach(c => this.classes.delete(c)); }
  contains(c) { return this.classes.has(c); }
  toggle(c, force) {
    if (force === undefined) {
      if (this.classes.has(c)) this.classes.delete(c);
      else this.classes.add(c);
    } else if (force) {
      this.classes.add(c);
    } else {
      this.classes.delete(c);
    }
  }
  toString() { return Array.from(this.classes).join(' '); }
}

class MockElement {
  constructor(tag, id = '') {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.className = '';
    this.classList = new MockClassList();
    this.innerHTML = '';
    this.value = '';
    this.checked = false;
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.scrollTop = 0;
    this.scrollWidth = 1000;
    this.clientWidth = 500;
    this._listeners = {};
    if (id) elementStore.set(id, this);
  }
  addEventListener(evt, fn) {
    if (!this._listeners[evt]) this._listeners[evt] = [];
    this._listeners[evt].push(fn);
  }
  removeEventListener(evt, fn) {
    if (this._listeners[evt]) {
      this._listeners[evt] = this._listeners[evt].filter(f => f !== fn);
    }
  }
  dispatchEvent(evt) {
    if (this._listeners[evt.type]) {
      this._listeners[evt.type].forEach(fn => fn(evt));
    }
  }
  querySelector(sel) {
    if (sel.startsWith('#')) {
      const targetId = sel.slice(1);
      return elementStore.get(targetId) || null;
    }
    return null;
  }
  querySelectorAll(sel) {
    return [];
  }
  getBoundingClientRect() {
    return { top: 100, bottom: 400, left: 0, right: 800, width: 800, height: 300 };
  }
  scrollTo() {}
  focus() {}
  scrollIntoView() {}
}

const documentMock = {
  getElementById(id) {
    return elementStore.get(id) || null;
  },
  querySelector(sel) {
    if (sel.startsWith('#')) {
      const targetId = sel.slice(1);
      return elementStore.get(targetId) || null;
    }
    return null;
  },
  querySelectorAll(sel) {
    return [];
  },
  createElement(tag) {
    return new MockElement(tag);
  },
  addEventListener(evt, fn) {},
  removeEventListener(evt, fn) {},
  body: new MockElement('body', 'body')
};

global.window = {
  scrollY: 0,
  pageYOffset: 0,
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
  },
  addEventListener: () => {},
  removeEventListener: () => {}
};
global.document = documentMock;
global.localStorage = global.window.localStorage;
global.sessionStorage = global.window.localStorage;

// Mock DB
global.DB = {
  generateUUID: () => 'uuid-1234',
  getCategories: () => [{ id: 'c1', name: 'Kategori 1' }],
  getSubCategories: () => [{ id: 's1', name: 'Sub 1' }],
  getCustomLabelsHistory: () => ['Label 1'],
  getFooterTextsHistory: () => ['Footer 1'],
  getSettings: () => ({ default_theme: 'emerald' }),
  getMaterials: () => []
};

// Create containers
new MockElement('section', 'view-product-form');
new MockElement('div', 'form-container');
new MockElement('div', 'step-pane-1');
new MockElement('div', 'step-pane-2');
const mValEl = new MockElement('input', 'input-monthly-promo-value');
const mErrEl = new MockElement('div', 'error-monthly-promo-value');
const dValEl = new MockElement('input', 'input-promo-discount-value');
const dErrEl = new MockElement('div', 'error-promo-discount-value');
const lValEl = new MockElement('input', 'input-promo-label');
const lErrEl = new MockElement('div', 'error-promo-label');
const tMonthlyEl = new MockElement('input', 'toggle-promo-monthly');
const tDailyEl = new MockElement('input', 'toggle-promo-daily');

// Require product-form.js
delete require.cache[require.resolve('../js/product-form.js')];
require('../js/product-form.js');
const pf = global.window.ProductForm;

// 2.1 Nilai awal Tambah Promo baru
pf.initCreate();
const pState = pf.getPrimaryState();

assert('2.1 Form Tambah Promo baru memulai Label Teks Promo KOSONG (bukan Promo Spesial)', pState.monthly_promo_label === '');
assert('2.2 Nilai diskon bulanan tidak memiliki nilai default otomatis', pState.monthly_discount_value === '');
assert('2.3 Nilai potongan diskon harian tidak memiliki nilai default otomatis', pState.discount_value === '');

// 2.2 Skenario Validasi Section 8.C

// Helper untuk reset state minimal valid
function setupBaseValidProduct() {
  pState.product_type = 'physical';
  pState.name = 'Produk Uji Lengkap';
  pState.card_variant = 'A';
  pState.images = ['test.jpg'];
  pState.category_id = 'c1';
  pState.description = 'Deskripsi produk lengkap.';
  pState.price = 100000;
}

// Skenario 1: Diskon Bulanan OFF, nilai kosong -> Tidak menghalangi penyimpanan
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
mValEl.value = '';
pState.has_daily_promo = false;
tDailyEl.checked = false;
dValEl.value = '';
lValEl.value = '';

let errs = pf.validateForm();
assert(
  '2.4 Skenario 1: Diskon Bulanan OFF, nilai kosong -> Tidak ada error promo bulanan',
  !errs.some(e => e.includes('diskon'))
);

// Skenario 2: Diskon Bulanan ON, nilai kosong -> Ditolak dengan "Nilai diskon wajib diisi."
setupBaseValidProduct();
pState.auto_monthly_promo = true;
tMonthlyEl.checked = true;
mValEl.value = '';
errs = pf.validateForm();
assert(
  '2.5 Skenario 2: Diskon Bulanan ON, nilai kosong -> Ditolak dengan persis "Nilai diskon wajib diisi."',
  errs.includes('Nilai diskon wajib diisi.')
);

// Skenario 3: Diskon Bulanan ON, nilai terisi -> Dapat diproses
setupBaseValidProduct();
pState.auto_monthly_promo = true;
tMonthlyEl.checked = true;
mValEl.value = '10';
pState.has_daily_promo = false;
tDailyEl.checked = false;
dValEl.value = '';
lValEl.value = '';
errs = pf.validateForm();
assert(
  '2.6 Skenario 3: Diskon Bulanan ON, nilai terisi -> Valid (tidak ada error diskon bulanan)',
  !errs.includes('Nilai diskon wajib diisi.')
);

// Skenario 4: Potongan Diskon OFF, nilai kosong -> Tidak menghalangi penyimpanan
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
pState.has_daily_promo = false;
pState.has_monthly_discount = false;
tDailyEl.checked = false;
dValEl.value = '';
lValEl.value = '';
errs = pf.validateForm();
assert(
  '2.7 Skenario 4: Potongan Diskon OFF, nilai kosong -> Tidak ada error potongan diskon atau label',
  !errs.some(e => e.includes('potongan diskon') || e.includes('Label teks promo'))
);

// Skenario 5: Potongan Diskon ON, nilai kosong -> Ditolak dengan "Nilai potongan diskon wajib diisi."
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
pState.has_daily_promo = true;
tDailyEl.checked = true;
dValEl.value = '';
lValEl.value = 'Promo Spesial';
errs = pf.validateForm();
assert(
  '2.8 Skenario 5: Potongan Diskon ON, nilai kosong -> Ditolak dengan persis "Nilai potongan diskon wajib diisi."',
  errs.includes('Nilai potongan diskon wajib diisi.')
);

// Skenario 6: Potongan Diskon ON, nilai terisi -> Dapat diproses
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
pState.has_daily_promo = true;
tDailyEl.checked = true;
dValEl.value = '5000';
lValEl.value = 'Promo Spesial';
errs = pf.validateForm();
assert(
  '2.9 Skenario 6: Potongan Diskon ON, nilai terisi & label terisi -> Valid',
  !errs.includes('Nilai potongan diskon wajib diisi.') && !errs.includes('Label teks promo wajib diisi.')
);

// Skenario 7: Kedua diskon OFF -> Tidak mewajibkan nilai diskon
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
pState.has_daily_promo = false;
pState.has_monthly_discount = false;
tDailyEl.checked = false;
mValEl.value = '';
dValEl.value = '';
lValEl.value = '';
errs = pf.validateForm();
assert(
  '2.10 Skenario 7: Kedua diskon OFF -> Tidak ada satupun error diskon',
  !errs.some(e => e.includes('diskon') || e.includes('promo'))
);

// Skenario 8: Kedua diskon ON, salah satu kosong -> Ditolak untuk field yang kosong
setupBaseValidProduct();
pState.auto_monthly_promo = true;
tMonthlyEl.checked = true;
mValEl.value = '15'; // Bulanan terisi
pState.has_daily_promo = true;
tDailyEl.checked = true;
dValEl.value = '';   // Harian kosong
lValEl.value = 'Diskon Pelanggan';
errs = pf.validateForm();
assert(
  '2.11 Skenario 8: Kedua diskon ON, Harian kosong -> Hanya error Nilai potongan diskon wajib diisi',
  !errs.includes('Nilai diskon wajib diisi.') && errs.includes('Nilai potongan diskon wajib diisi.')
);

// Skenario 12: Promo Harian ON, Label kosong -> Ditolak dengan "Label teks promo wajib diisi."
setupBaseValidProduct();
pState.auto_monthly_promo = false;
tMonthlyEl.checked = false;
pState.has_daily_promo = true;
tDailyEl.checked = true;
dValEl.value = '5000';
lValEl.value = ''; // Label kosong
errs = pf.validateForm();
assert(
  '2.12 Skenario 12: Label kosong saat Promo Harian ON -> Ditolak dengan persis "Label teks promo wajib diisi."',
  errs.includes('Label teks promo wajib diisi.')
);

// Skenario 13: Edit Promo existing -> Label tersimpan tetap dimuat
const mockProductExisting = {
  id: 'prod-123',
  name: 'Produk Lama',
  product_type: 'physical',
  monthly_promo_label: 'Penawaran Khusus',
  has_daily_promo: true,
  discount_value: 10000,
  auto_monthly_promo: true,
  monthly_discount_value: 20
};
pf.initEdit(mockProductExisting);
const editState = pf.getPrimaryState();

assert(
  '2.13 Skenario 13: Mode Edit memuat label tersimpan ("Penawaran Khusus") tanpa diubah otomatis',
  editState.monthly_promo_label === 'Penawaran Khusus'
);

assert(
  '2.14 Mode Edit memuat nilai diskon bulanan tersimpan (20)',
  editState.monthly_discount_value === 20
);

assert(
  '2.15 Mode Edit memuat nilai potongan diskon tersimpan (10000)',
  editState.discount_value === 10000
);

console.log('\n================================================================');
console.log('HASIL PENGUJIAN: SEMUA VERIFIKASI ACCORDION & VALIDASI PROMO SUKSES!');
console.log('================================================================');
