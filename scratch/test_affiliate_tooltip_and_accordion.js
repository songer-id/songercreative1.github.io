const fs = require('fs');
const assert = require('assert');

console.log('================================================================');
console.log('SUITE 1: STRUKTUR MARKUP TOOLTIP & ACCORDION KOMISI AFILIASI');
console.log('================================================================');

const pfContent = fs.readFileSync('js/product-form.js', 'utf8');

function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    process.exit(1);
  }
}

// 1. Tooltip A: Komisi Afiliasi
test('1. Tooltip A (Komisi Afiliasi) memiliki class .btn-help-popover, .admin-help-tooltip, dan redaksi persis', () => {
  assert(pfContent.includes('id="btn-tooltip-affiliate"'), '#btn-tooltip-affiliate harus ada');
  assert(pfContent.includes('id="tooltip-popover-affiliate"'), '#tooltip-popover-affiliate harus ada');

  // Redaksi persis
  const exactRedaction = 'Atur komisi yang diberikan kepada afiliasi atas penjualan produk melalui program afiliasi.';
  assert(pfContent.includes(exactRedaction), `Redaksi Tooltip A harus persis: "${exactRedaction}"`);

  // Class floating tooltip
  const matchA = pfContent.match(/<div[^>]*id="btn-tooltip-affiliate"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
  assert(matchA, 'Container Tooltip A harus ditemukan');
  assert(matchA[0].includes('btn-help-popover'), 'Tooltip A harus memiliki class btn-help-popover');
  assert(matchA[0].includes('admin-help-tooltip'), 'Tooltip A harus memiliki class admin-help-tooltip');
  assert(matchA[0].includes('bi-question-circle'), 'Tooltip A harus memiliki ikon bi-question-circle');
});

// 2. Tooltip B: Minimal Jumlah Pesanan (Qty)
test('2. Tooltip B (Minimal Qty) memiliki class .btn-help-popover, .admin-help-tooltip, dan redaksi persis', () => {
  assert(pfContent.includes('id="btn-tooltip-min-qty"'), '#btn-tooltip-min-qty harus ada');
  assert(pfContent.includes('id="tooltip-popover-min-qty"'), '#tooltip-popover-min-qty harus ada');

  // Redaksi persis
  const exactRedaction = 'Jumlah minimum produk dalam satu pesanan agar ketentuan komisi afiliasi berlaku.';
  assert(pfContent.includes(exactRedaction), `Redaksi Tooltip B harus persis: "${exactRedaction}"`);

  // Class floating tooltip
  const matchB = pfContent.match(/<div[^>]*id="btn-tooltip-min-qty"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
  assert(matchB, 'Container Tooltip B harus ditemukan');
  assert(matchB[0].includes('btn-help-popover'), 'Tooltip B harus memiliki class btn-help-popover');
  assert(matchB[0].includes('admin-help-tooltip'), 'Tooltip B harus memiliki class admin-help-tooltip');
  assert(matchB[0].includes('bi-question-circle'), 'Tooltip B harus memiliki ikon bi-question-circle');
});

// 3. Tooltip C: Min. Nilai Pesanan (Rp)
test('3. Tooltip C (Min. Nilai Pesanan) memiliki class .btn-help-popover, .admin-help-tooltip, dan redaksi persis', () => {
  assert(pfContent.includes('id="btn-tooltip-min-order"'), '#btn-tooltip-min-order harus ada');
  assert(pfContent.includes('id="tooltip-popover-min-order"'), '#tooltip-popover-min-order harus ada');

  // Redaksi persis
  const exactRedaction = 'Nilai minimum pesanan yang harus dipenuhi agar ketentuan komisi afiliasi berlaku.';
  assert(pfContent.includes(exactRedaction), `Redaksi Tooltip C harus persis: "${exactRedaction}"`);

  // Class floating tooltip
  const matchC = pfContent.match(/<div[^>]*id="btn-tooltip-min-order"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
  assert(matchC, 'Container Tooltip C harus ditemukan');
  assert(matchC[0].includes('btn-help-popover'), 'Tooltip C harus memiliki class btn-help-popover');
  assert(matchC[0].includes('admin-help-tooltip'), 'Tooltip C harus memiliki class admin-help-tooltip');
  assert(matchC[0].includes('bi-question-circle'), 'Tooltip C harus memiliki ikon bi-question-circle');
});

// 4. Accordion Bentuk & Nilai Komisi Afiliasi
test('4. Accordion Bentuk & Nilai Komisi Afiliasi menggunakan komponen Accordion Input/Pilih', () => {
  assert(pfContent.includes('id="wrapper-affiliate-unit"'), '#wrapper-affiliate-unit harus ada');
  assert(pfContent.includes('id="input-affiliate-unit"'), '#input-affiliate-unit harus ada');
  assert(pfContent.includes('id="affiliate-unit-popover"'), '#affiliate-unit-popover harus ada');
  assert(pfContent.includes('id="affiliate-unit-chevron"'), '#affiliate-unit-chevron harus ada');
  assert(pfContent.includes('id="select-affiliate-unit" class="hidden"'), '#select-affiliate-unit hidden harus ada');
  assert(pfContent.includes('placeholder="Input"'), 'Placeholder input harus "Input"');
});

// 5. Opsi Komisi Afiliasi lengkap ([%] Persen & [IDR] Komisi Rp)
test('5. Opsi Komisi Afiliasi lengkap ([%] Persen dan [IDR] Komisi Rp)', () => {
  assert(pfContent.includes('data-value="percentage"'), 'Opsi percentage harus ada');
  assert(pfContent.includes('data-label="[%] Persen"'), 'Label [%] Persen harus ada');
  assert(pfContent.includes('data-value="fixed"'), 'Opsi fixed harus ada');
  assert(pfContent.includes('data-label="[IDR] Komisi Rp"'), 'Label [IDR] Komisi Rp harus ada');
});

// 6. Placeholder Nilai Komisi Tunggal
test('6. Placeholder #input-affiliate-single-value adalah persis "Input"', () => {
  const matchSingleVal = pfContent.match(/id="input-affiliate-single-value"[^>]*placeholder="([^"]*)"/);
  assert(matchSingleVal, 'input-affiliate-single-value harus ditemukan');
  assert.strictEqual(matchSingleVal[1], 'Input', 'Placeholder input single value harus persis "Input"');
});

// 7. Pembersihan listener manual lama di initAffiliateGlobalListeners
test('7. Listener manual lama untuk tooltip komisi di initAffiliateGlobalListeners telah dibersihkan', () => {
  const listenerMatch = pfContent.match(/function initAffiliateGlobalListeners\(\) \{([\s\S]*?)\n  \}/);
  assert(listenerMatch, 'initAffiliateGlobalListeners harus ditemukan');
  assert(!listenerMatch[1].includes('#btn-tooltip-affiliate'), 'Handler klik manual #btn-tooltip-affiliate tidak boleh ada di initAffiliateGlobalListeners');
  assert(!listenerMatch[1].includes('#btn-tooltip-min-order'), 'Handler klik manual #btn-tooltip-min-order tidak boleh ada di initAffiliateGlobalListeners');
});

console.log('\n================================================================');
console.log('SUITE 2: RUNTIME SIMULASI & INTEGRASI ACCORDION KOMISI AFILIASI');
console.log('================================================================');

// Runtime DOM Mock setup
const elementStore = new Map();
const docListeners = {};

class MockClassList {
  constructor(initStr = '') {
    this.classes = new Set(initStr.split(' ').filter(Boolean));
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
  constructor(tag, id = '', attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this._className = attrs.className || '';
    this.classList = new MockClassList(this._className);
    this.innerHTML = '';
    this.value = attrs.value || '';
    this.checked = attrs.checked || false;
    this.readOnly = attrs.readOnly || false;
    this.placeholder = attrs.placeholder || '';
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.parentElement = null;
    this.attributes = { ...attrs };
    this._listeners = {};
    if (id) elementStore.set(id, this);
  }
  get className() {
    return this._className || '';
  }
  set className(val) {
    this._className = val || '';
    this.classList = new MockClassList(this._className);
  }
  getAttribute(attr) {
    if (attr === 'placeholder') return this.placeholder || this.attributes.placeholder;
    return this.attributes[attr] || null;
  }
  setAttribute(attr, val) {
    this.attributes[attr] = String(val);
    if (attr === 'placeholder') this.placeholder = String(val);
  }
  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  remove() {
    if (this.parentElement) {
      this.parentElement.children = this.parentElement.children.filter(c => c !== this);
    }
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
    if (!evt.target) evt.target = this;
    if (typeof this['on' + evt.type] === 'function') {
      this['on' + evt.type](evt);
    }
    if (this._listeners[evt.type]) {
      this._listeners[evt.type].forEach(fn => fn(evt));
    }
    return true;
  }
  click() {
    const ev = { type: 'click', preventDefault: () => {}, stopPropagation: () => {}, target: this };
    if (typeof this.onclick === 'function') {
      this.onclick(ev);
    }
    if (this._listeners['click']) {
      this._listeners['click'].forEach(fn => fn(ev));
    }
  }
  querySelectorAll(sel) {
    const results = [];
    const check = (node) => {
      if (sel.startsWith('.')) {
        const cls = sel.substring(1);
        if (node.classList && node.classList.contains(cls)) results.push(node);
      }
      (node.children || []).forEach(check);
    };
    (this.children || []).forEach(check);
    return results;
  }
  querySelector(sel) {
    const all = this.querySelectorAll(sel);
    return all.length > 0 ? all[0] : null;
  }
  getBoundingClientRect() {
    return { top: 100, bottom: 250, left: 100, right: 300, width: 200, height: 150 };
  }
  contains(target) {
    if (this === target) return true;
    let cur = target ? target.parentElement : null;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentElement;
    }
    return false;
  }
  closest(sel) {
    let cur = this;
    while (cur) {
      if (sel.startsWith('#') && cur.id === sel.substring(1)) return cur;
      if (sel.startsWith('.') && cur.classList && cur.classList.contains(sel.substring(1))) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  scrollTo() {}
  focus() {}
  scrollIntoView() {}
}

const mockDoc = {
  body: new MockElement('body', 'body'),
  getElementById(id) {
    return elementStore.get(id) || null;
  },
  querySelector(sel) {
    if (sel.startsWith('#')) return elementStore.get(sel.substring(1)) || null;
    return null;
  },
  querySelectorAll() { return []; },
  createElement(tag) { return new MockElement(tag); },
  addEventListener(evt, fn) {
    if (!docListeners[evt]) docListeners[evt] = [];
    docListeners[evt].push(fn);
  },
  removeEventListener() {}
};

// Create main form containers
new MockElement('section', 'view-product-form');
new MockElement('div', 'form-container');
new MockElement('div', 'admin-main-viewport');
new MockElement('section', 'view-dashboard');
new MockElement('div', 'step-pane-1');
new MockElement('div', 'step-pane-2');

global.window = {
  innerHeight: 800,
  innerWidth: 1200,
  scrollY: 0,
  pageYOffset: 0,
  addEventListener: (evt, fn) => {
    if (!docListeners[evt]) docListeners[evt] = [];
    docListeners[evt].push(fn);
  },
  removeEventListener: () => {}
};

global.document = mockDoc;
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.sessionStorage = global.localStorage;

global.Event = class MockEvent {
  constructor(type, opts = {}) {
    this.type = type;
    this.bubbles = opts.bubbles || false;
  }
  preventDefault() {}
  stopPropagation() {}
};

global.DB = {
  generateUUID: () => 'uuid-123',
  getCategories: () => [{ id: 'cat1', name: 'Makanan & Minuman' }],
  getSubCategories: () => [],
  getProducts: () => [],
  saveProducts: () => {},
  getCustomLabelsHistory: () => [],
  getFooterTextsHistory: () => [],
  getSettings: () => ({ default_theme: 'emerald', city: 'Surabaya', province: 'Jawa Timur', show_location: true }),
  getPromoPrograms: () => [],
  getMaterials: () => []
};

global.App = {
  showToast: () => {}
};

// Load product-form.js
require('../js/product-form.js');
const pf = global.window.ProductForm;

assert(pf, 'ProductForm module harus dimuat');

test('8. Simulasi interaksi Accordion: Toggle buka/tutup dan rotasi chevron', () => {
  // Buat elemen accordion
  const wrapper = new MockElement('div', 'wrapper-affiliate-unit', { className: 'custom-select-group' });
  const input = new MockElement('input', 'input-affiliate-unit', { value: '[%] Persen', placeholder: 'Input', readOnly: true });
  const chevron = new MockElement('i', 'affiliate-unit-chevron');
  const chevParent = new MockElement('div', 'chev-parent');
  chevParent.appendChild(chevron);
  const select = new MockElement('select', 'select-affiliate-unit', { value: 'percentage', className: 'hidden' });
  const popover = new MockElement('div', 'affiliate-unit-popover', { className: 'hidden' });

  const itemPct = new MockElement('div', 'item-pct', { className: 'custom-affiliate-unit-item is-selected' });
  itemPct.setAttribute('data-value', 'percentage');
  itemPct.setAttribute('data-label', '[%] Persen');
  const checkPct = new MockElement('i', 'check-pct', { className: 'bi bi-check2' });
  itemPct.appendChild(checkPct);

  const itemFixed = new MockElement('div', 'item-fixed', { className: 'custom-affiliate-unit-item' });
  itemFixed.setAttribute('data-value', 'fixed');
  itemFixed.setAttribute('data-label', '[IDR] Komisi Rp');

  popover.appendChild(itemPct);
  popover.appendChild(itemFixed);

  wrapper.appendChild(input);
  wrapper.appendChild(chevParent);
  wrapper.appendChild(select);
  wrapper.appendChild(popover);

  // Jalankan inisialisasi form
  pf.initCreate();

  // Set Step 1 valid data agar goToStep(2) dapat berpindah
  const state = pf.getPrimaryState();
  state.product_type = 'physical';
  state.is_active = true;
  state.card_variant = 'A';
  state.images = ['cover.jpg'];
  state.name = 'Produk Uji Lengkap Afiliasi';
  state.category_id = 'cat1';
  state.show_badge = false;

  global.window.showWizardErrorBanner = (errs) => {
    console.log('Wizard validation errors:', errs);
  };

  // Pindah ke Step 2
  pf.goToStep(2);

  assert(typeof input.onclick === 'function', 'input-affiliate-unit harus memiliki onclick toggle handler');

  // Klik untuk membuka
  input.click();
  assert(!popover.classList.contains('hidden'), 'Popover harus terbuka setelah di-klik');
  assert.strictEqual(chevron.style.transform, 'rotate(180deg)', 'Chevron harus rotasi 180deg');

  // Klik lagi untuk menutup
  input.click();
  assert(popover.classList.contains('hidden'), 'Popover harus tertutup setelah di-klik kedua');
  assert.strictEqual(chevron.style.transform, '', 'Chevron harus kembali normal');
});

test('9. Simulasi interaksi Accordion: Pemilihan opsi Komisi Rp ([IDR])', () => {
  const input = elementStore.get('input-affiliate-unit');
  const popover = elementStore.get('affiliate-unit-popover');
  const chevron = elementStore.get('affiliate-unit-chevron');
  const select = elementStore.get('select-affiliate-unit');
  const itemFixed = elementStore.get('item-fixed');
  const itemPct = elementStore.get('item-pct');

  // Buka popover
  input.click();
  assert(!popover.classList.contains('hidden'), 'Popover harus terbuka');

  // Klik opsi Fixed
  assert(typeof itemFixed.onclick === 'function', 'itemFixed harus memiliki onclick handler');
  itemFixed.click();

  // Verifikasi perubahan nilai
  assert.strictEqual(input.value, '[IDR] Komisi Rp', 'Input display harus "[IDR] Komisi Rp"');
  assert.strictEqual(select.value, 'fixed', 'Select hidden harus "fixed"');
  assert(popover.classList.contains('hidden'), 'Popover harus tertutup');
  assert.strictEqual(chevron.style.transform, '', 'Chevron harus kembali normal');

  // Verifikasi pemindahan checkmark
  assert(itemFixed.classList.contains('is-selected'), 'itemFixed harus is-selected');
  assert(itemFixed.querySelector('.bi-check2') !== null, 'itemFixed harus memiliki ikon bi-check2');
  assert(!itemPct.classList.contains('is-selected'), 'itemPct tidak boleh is-selected');
  assert(itemPct.querySelector('.bi-check2') === null, 'itemPct tidak boleh memiliki ikon bi-check2');
});

test('10. Simulasi Escape dan Outside Click untuk menutup Accordion', () => {
  const input = elementStore.get('input-affiliate-unit');
  const popover = elementStore.get('affiliate-unit-popover');
  const wrapper = elementStore.get('wrapper-affiliate-unit');

  // Buka popover
  input.click();
  assert(!popover.classList.contains('hidden'), 'Popover harus terbuka');

  // Tekan tombol Escape
  const keyListeners = docListeners['keydown'] || [];
  keyListeners.forEach(fn => fn({ key: 'Escape' }));
  assert(popover.classList.contains('hidden'), 'Escape key harus menutup popover');

  // Buka lagi
  input.click();
  assert(!popover.classList.contains('hidden'), 'Popover harus terbuka lagi');

  // Klik di luar wrapper
  const outsideEl = new MockElement('div', 'outside-element');
  const clickListeners = docListeners['click'] || [];
  clickListeners.forEach(fn => fn({ target: outsideEl }));
  assert(popover.classList.contains('hidden'), 'Outside click harus menutup popover');
});

test('11. Integrasi Edit Produk: Memuat unit tersimpan "fixed" dan nilai komisi', () => {
  const mockProduct = {
    id: 'prod-aff-test-999',
    name: 'Produk Uji Afiliasi Khusus',
    category_id: 'cat1',
    price: 150000,
    has_affiliate_commission: true,
    affiliate_commission_mode: 'single',
    affiliate_commission_unit: 'fixed',
    affiliate_commission_value: 20000,
    affiliate_min_qty: 3,
    affiliate_min_order_amount: 50000
  };

  const loaded = pf.loadProductForEdit(mockProduct);
  assert.strictEqual(loaded, true, 'ProductForm.loadProductForEdit harus mengembalikan true');

  const state = pf.getPrimaryState();
  assert.strictEqual(state.has_affiliate_commission, true, 'has_affiliate_commission harus true');
  assert.strictEqual(state.affiliate_commission_unit, 'fixed', 'affiliate_commission_unit harus fixed');
  assert.strictEqual(state.affiliate_commission_value, 20000, 'affiliate_commission_value harus 20000');
  assert.strictEqual(state.affiliate_min_qty, 3, 'affiliate_min_qty harus 3');
  assert.strictEqual(state.affiliate_min_order_amount, 50000, 'affiliate_min_order_amount harus 50000');
});

console.log('\n================================================================');
console.log('SEMUA PENGUJIAN TOOLTIP & ACCORDION KOMISI AFILIASI BERHASIL (100% PASS)');
console.log('================================================================');
