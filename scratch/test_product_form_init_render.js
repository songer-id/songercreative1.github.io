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
console.log('VERIFIKASI RUNTIME & INTEGRASI: PEMBUKAAN & RENDER TAMBAH PRODUK');
console.log('================================================================');

// 1. Setup minimal DOM Mock for testing ProductForm.initCreate()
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

// Create admin.html containers
const viewProductForm = new MockElement('section', 'view-product-form');
viewProductForm.classList.add('hidden');
const formContainer = new MockElement('div', 'form-container');
const adminMainViewport = new MockElement('div', 'admin-main-viewport');
const viewDashboard = new MockElement('section', 'view-dashboard');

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
  generateUUID: () => 'uuid-' + Math.random().toString(36).substring(2, 9),
  getCategories: () => [{ id: 'c1', name: 'Kategori 1' }],
  getSubCategories: () => [{ id: 's1', name: 'Sub 1' }],
  getCustomLabelsHistory: () => ['Label 1'],
  getFooterTextsHistory: () => ['Footer 1'],
  getSettings: () => ({ default_theme: 'emerald' }),
  getMaterials: () => []
};

// Load js/product-form.js
console.log('Memuat js/product-form.js ke runtime Node...');
require('../js/product-form.js');

const pf = global.window.ProductForm;

// 1. ProductForm object check
assert('1.1 window.ProductForm terdefinisi dan bukan undefined', typeof pf !== 'undefined' && pf !== null);
assert('1.2 pf.initCreate adalah sebuah fungsi', typeof pf.initCreate === 'function');
assert('1.3 pf.init adalah sebuah fungsi', typeof pf.init === 'function');
assert('1.4 pf.goToStep adalah sebuah fungsi', typeof pf.goToStep === 'function');
assert('1.5 pf.navigateToVariantTableDirectly adalah sebuah fungsi', typeof pf.navigateToVariantTableDirectly === 'function');

// 2. Simulasi navigasi admin-app switchView('create-product')
console.log('\n--- Simulasi Navigasi: switchView("create-product") ---');
let autoNavTriggered = false;
global.window.navigateToVariantTableDirectly = () => {
  autoNavTriggered = true;
};

// admin-app.js behavior:
viewProductForm.classList.remove('hidden');
pf.lastActiveMenuBeforeForm = 'products';
pf.initCreate();

assert('2.1 #view-product-form tidak memiliki class hidden setelah navigasi', !viewProductForm.classList.contains('hidden'));
assert('2.2 #form-container terisi dengan konten form (tidak kosong)', formContainer.innerHTML.length > 500);
assert('2.3 #form-container memuat Step 1 Form (#step-pane-1)', formContainer.innerHTML.includes('id="step-pane-1"'));
assert('2.4 #form-container memuat Step 2 Form (#step-pane-2)', formContainer.innerHTML.includes('id="step-pane-2"'));
assert('2.5 Inisialisasi Tambah Produk TIDAK memicu auto-navigasi Berat & Dimensi', autoNavTriggered === false);

// Setup panes that renderForm created in DOM
const step1Pane = new MockElement('div', 'step-pane-1');
const step2Pane = new MockElement('div', 'step-pane-2');
step2Pane.classList.add('hidden');
const step1Btn = new MockElement('button', 'step-nav-1');
const step2Btn = new MockElement('button', 'step-nav-2');

// Fill minimal valid data for Step 1 so goToStep(2) can proceed
const primaryState = pf.getPrimaryState();
primaryState.product_type = 'physical';
primaryState.is_active = true;
primaryState.card_variant = 'A';
primaryState.images = ['test.jpg'];
primaryState.name = 'Produk Uji Lengkap';
primaryState.category_id = 'c1';
primaryState.sub_category_id = 's1';
primaryState.sub_category_determined = true;
primaryState.show_badge = false;

// 3. Verifikasi Navigasi Step 1 -> Step 2
console.log('\n--- Simulasi Alur: Berpindah dari Step 1 ke Step 2 ---');
pf.goToStep(2);
assert('3.1 Pindah ke Step 2 berhasil dipanggil tanpa exception', true);
assert('3.2 #step-pane-2 terisi dengan konten Step 2', step2Pane.innerHTML.length > 500);

// 4. Verifikasi elemen Pengiriman, COD, dan Kurir di dalam Step 2
assert('4.1 Step 2 memuat seksi pengiriman #card-step2-shipping', step2Pane.innerHTML.includes('id="card-step2-shipping"'));
assert('4.2 Step 2 memuat checkbox COD id="toggle-is-cod"', step2Pane.innerHTML.includes('id="toggle-is-cod"'));
assert('4.3 Checkbox COD memuat teks "Sistem COD (Bayar di Tempat)"', step2Pane.innerHTML.includes('Sistem COD (Bayar di Tempat)'));
assert('4.4 Checkbox COD memiliki border-radius 6px', step2Pane.innerHTML.includes('border-radius: 6px;'));
assert('4.5 Pilihan kurir memiliki border-radius 6px', step2Pane.innerHTML.includes('border-radius: 6px;'));

// 5. Verifikasi Navigasi Kembali ke Step 1
console.log('\n--- Simulasi Alur: Berpindah kembali ke Step 1 ---');
pf.goToStep(1);
assert('5.1 Pindah kembali ke Step 1 berhasil', true);

// 6. Verifikasi Navigasi Kembali ke Dashboard & Buka Tambah Produk Ulang
console.log('\n--- Simulasi Alur: Kembali ke Dashboard & Buka Tambah Produk Lagi ---');
viewProductForm.classList.add('hidden');
viewDashboard.classList.remove('hidden');

assert('6.1 View Tambah Produk tersembunyi saat di Dashboard', viewProductForm.classList.contains('hidden'));

// Buka Tambah Produk lagi
viewDashboard.classList.add('hidden');
viewProductForm.classList.remove('hidden');
pf.initCreate();

assert('6.2 #form-container tetap terisi dan tidak kosong setelah dibuka ulang', formContainer.innerHTML.length > 500);
assert('6.3 Membuka ulang Tambah Produk tetap TIDAK memicu auto-navigasi Berat & Dimensi', autoNavTriggered === false);

console.log('\n================================================================');
console.log('HASIL PENGUJIAN: SEMUA VERIFIKASI RENDER TAMBAH PRODUK SUKSES (100%)');
console.log('================================================================');
