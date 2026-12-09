const fs = require('fs');
const assert = require('assert');

console.log('================================================================');
console.log('SUITE 1: STRUKTUR MARKUP & ACCORDION INPUT/PILIH SPESIFIKASI');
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

// 1. Kondisi Produk Accordion Input/Pilih
test('1. Kondisi Produk menggunakan Accordion Input/Pilih #wrapper-prod-condition', () => {
  assert(pfContent.includes('id="wrapper-prod-condition"'), '#wrapper-prod-condition harus ada');
  assert(pfContent.includes('id="input-prod-condition"'), '#input-prod-condition harus ada');
  assert(pfContent.includes('id="prod-condition-popover"'), '#prod-condition-popover harus ada');
  assert(pfContent.includes('id="prod-condition-chevron"'), '#prod-condition-chevron harus ada');
  assert(pfContent.includes('id="select-prod-condition"'), '#select-prod-condition hidden harus ada');
});

// 2. Jenis Garansi Accordion Input/Pilih
test('2. Jenis Garansi menggunakan Accordion Input/Pilih #wrapper-warranty-type', () => {
  assert(pfContent.includes('id="wrapper-warranty-type"'), '#wrapper-warranty-type harus ada');
  assert(pfContent.includes('id="input-warranty-type"'), '#input-warranty-type harus ada');
  assert(pfContent.includes('id="warranty-type-popover"'), '#warranty-type-popover harus ada');
  assert(pfContent.includes('id="warranty-type-chevron"'), '#warranty-type-chevron harus ada');
  assert(pfContent.includes('id="select-warranty-type"'), '#select-warranty-type hidden harus ada');
});

// 3. Masa Garansi Accordion Input/Pilih
test('3. Masa Garansi menggunakan Accordion Input/Pilih #wrapper-warranty-unit', () => {
  assert(pfContent.includes('id="wrapper-warranty-unit"'), '#wrapper-warranty-unit harus ada');
  assert(pfContent.includes('id="input-warranty-unit"'), '#input-warranty-unit harus ada');
  assert(pfContent.includes('id="warranty-unit-popover"'), '#warranty-unit-popover harus ada');
  assert(pfContent.includes('id="warranty-unit-chevron"'), '#warranty-unit-chevron harus ada');
  assert(pfContent.includes('id="select-warranty-unit"'), '#select-warranty-unit hidden harus ada');
});

// 4. Pilihan kondisi produk
test('4. Pilihan kondisi produk lengkap (Baru, Pernah Dipakai / Bekas)', () => {
  assert(pfContent.includes('data-value="new"'), 'Opsi new harus ada');
  assert(pfContent.includes('data-label="Baru"'), 'Label Baru harus ada');
  assert(pfContent.includes('data-value="used"'), 'Opsi used harus ada');
  assert(pfContent.includes('data-label="Pernah Dipakai / Bekas"'), 'Label Pernah Dipakai / Bekas harus ada');
});

// 5. Pilihan jenis garansi
test('5. Pilihan jenis garansi lengkap (Toko, Resmi Produsen, Distributor, Internasional)', () => {
  const types = ['Garansi Toko', 'Garansi Resmi Produsen', 'Garansi Distributor', 'Garansi Internasional'];
  types.forEach(t => {
    assert(pfContent.includes(`'${t}'`), `Jenis garansi ${t} harus ada di opsi array`);
  });
  assert(pfContent.includes('custom-warranty-type-item'), 'custom-warranty-type-item harus ada');
});

// 6. Pilihan masa garansi
test('6. Pilihan masa garansi lengkap (Tidak Ada Garansi, Hari, Bulan, Tahun, Seumur Hidup)', () => {
  const units = ['Tidak Ada Garansi', 'Hari', 'Bulan', 'Tahun', 'Seumur Hidup'];
  units.forEach(u => {
    assert(pfContent.includes(`'${u}'`), `Masa garansi ${u} harus ada di opsi array`);
  });
  assert(pfContent.includes('custom-warranty-unit-item'), 'custom-warranty-unit-item harus ada');
});

// 7. Merek: Songer Creative dihilangkan dari saran
test('7. Merek: Songer Creative tidak lagi muncul sebagai saran di datalist-product-brands', () => {
  const dlBrandMatch = pfContent.match(/<datalist id="datalist-product-brands">([\s\S]*?)<\/datalist>/);
  assert(dlBrandMatch, 'datalist-product-brands harus ditemukan');
  assert(!dlBrandMatch[1].includes('Songer Creative'), 'Songer Creative TIDAK boleh ada di datalist-product-brands');
  assert(dlBrandMatch[1].includes('Tanpa Merek'), 'Tanpa Merek harus tetap ada');
  assert(dlBrandMatch[1].includes('Custom / Merk Sendiri'), 'Custom / Merk Sendiri harus tetap ada');
  assert(dlBrandMatch[1].includes('Lokal'), 'Lokal harus tetap ada');
});

// 8. Merek manual tetap dapat diketik
test('8. Merek manual: input-product-brand tetap merupakan text input dengan datalist opsional', () => {
  assert(pfContent.includes('id="input-product-brand"'), '#input-product-brand harus ada');
  assert(pfContent.includes('list="datalist-product-brands"'), 'list datalist-product-brands harus terhubung');
});

// 9 & 10. Asal Produk: Indonesia (Lokal) -> Dalam Negeri/Lokal, Lamongan -> Jakarta
test('9 & 10. Asal Produk: Dalam Negeri/Lokal dan Jakarta terdaftar, Indonesia (Lokal) dan Lamongan dihilangkan', () => {
  const dlOriginMatch = pfContent.match(/<datalist id="datalist-product-origins">([\s\S]*?)<\/datalist>/);
  assert(dlOriginMatch, 'datalist-product-origins harus ditemukan');
  assert(dlOriginMatch[1].includes('Dalam Negeri/Lokal'), 'Dalam Negeri/Lokal harus ada');
  assert(dlOriginMatch[1].includes('Jakarta'), 'Jakarta harus ada');
  assert(dlOriginMatch[1].includes('Impor'), 'Impor harus tetap ada');
  assert(dlOriginMatch[1].includes('Jawa Timur'), 'Jawa Timur harus tetap ada');
  assert(dlOriginMatch[1].includes('Surabaya'), 'Surabaya harus tetap ada');
  assert(!dlOriginMatch[1].includes('Indonesia (Lokal)'), 'Indonesia (Lokal) TIDAK boleh ada di datalist');
  assert(!dlOriginMatch[1].includes('Lamongan'), 'Lamongan TIDAK boleh ada di datalist');
});

// 11. Atribut tambahan: Saran SKU dihilangkan
test('11. Atribut tambahan: Saran SKU Induk dihilangkan dari SPEC_TITLE_RECOMMENDATIONS dan datalist-spec-titles', () => {
  const dlSpecMatch = pfContent.match(/<datalist id="datalist-spec-titles">([\s\S]*?)<\/datalist>/);
  assert(dlSpecMatch, 'datalist-spec-titles harus ditemukan');
  assert(!dlSpecMatch[1].includes('SKU Induk'), 'SKU Induk TIDAK boleh ada di datalist-spec-titles');
  assert(!dlSpecMatch[1].includes('<option value="SKU"></option>'), 'SKU TIDAK boleh ada di datalist-spec-titles');
  assert(dlSpecMatch[1].includes('Dimensi (PxLxT)'), 'Dimensi harus ada');
  assert(dlSpecMatch[1].includes('Bahan'), 'Bahan harus ada');
  assert(dlSpecMatch[1].includes('Berat Bersih'), 'Berat Bersih harus ada');
  assert(dlSpecMatch[1].includes('Finishing'), 'Finishing harus ada');
  assert(dlSpecMatch[1].includes('Ketebalan'), 'Ketebalan harus ada');
  assert(dlSpecMatch[1].includes('Isi per Paket'), 'Isi per Paket harus ada');
  assert(dlSpecMatch[1].includes('Asal Produk'), 'Asal Produk harus ada');

  // Check SPEC_TITLE_RECOMMENDATIONS array
  const recMatch = pfContent.match(/const SPEC_TITLE_RECOMMENDATIONS = \[([\s\S]*?)\];/);
  assert(recMatch, 'SPEC_TITLE_RECOMMENDATIONS harus ditemukan');
  assert(!recMatch[1].includes('SKU Induk'), 'SKU Induk TIDAK boleh ada di SPEC_TITLE_RECOMMENDATIONS');
});

// 12. SKU Utama tetap berfungsi
test('12. SKU Utama: #input-prod-sku tetap ada dan berfungsi', () => {
  assert(pfContent.includes('id="input-prod-sku"'), '#input-prod-sku harus ada');
  assert(pfContent.includes('placeholder="SKU-XXXX"'), 'placeholder SKU-XXXX harus ada');
});

console.log('\n================================================================');
console.log('SUITE 2: RUNTIME SIMULASI & INTEGRASI EDIT/PENYIMPANAN SPESIFIKASI');
console.log('================================================================');

// Mock browser environment for runtime simulation
const listeners = {};
const mockElements = {};

function createMockEl(id, tagName = 'div', attrs = {}) {
  const el = {
    id,
    tagName: tagName.toUpperCase(),
    value: attrs.value || '',
    checked: attrs.checked || false,
    className: attrs.className || '',
    classList: {
      _classes: new Set((attrs.className || '').split(' ').filter(Boolean)),
      add(...cls) { cls.forEach(c => this._classes.add(c)); el.className = [...this._classes].join(' '); },
      remove(...cls) { cls.forEach(c => this._classes.delete(c)); el.className = [...this._classes].join(' '); },
      contains(c) { return this._classes.has(c); }
    },
    style: {},
    attributes: { ...attrs },
    getAttribute(attr) { return this.attributes[attr] ?? null; },
    setAttribute(attr, val) { this.attributes[attr] = String(val); },
    children: [],
    querySelectorAll(selector) {
      if (selector.startsWith('.')) {
        const cls = selector.substring(1);
        return this.children.filter(c => c.classList && c.classList.contains(cls));
      }
      return [];
    },
    querySelector(selector) {
      const all = this.querySelectorAll(selector);
      return all.length > 0 ? all[0] : null;
    },
    appendChild(child) { this.children.push(child); return child; },
    addEventListener(evt, fn) {
      if (!listeners[evt]) listeners[evt] = [];
      listeners[evt].push(fn);
    },
    dispatchEvent(evt) {
      if (typeof this['on' + evt.type] === 'function') {
        this['on' + evt.type](evt);
      }
      return true;
    },
    getBoundingClientRect() {
      return { top: 100, bottom: 200, left: 100, right: 300, width: 200, height: 100 };
    }
  };
  mockElements[id] = el;
  return el;
}

global.document = {
  getElementById(id) {
    return mockElements[id] || null;
  },
  querySelectorAll(sel) {
    if (sel.startsWith('#')) {
      const el = mockElements[sel.substring(1)];
      return el ? [el] : [];
    }
    return [];
  },
  addEventListener(evt, fn) {
    if (!listeners[evt]) listeners[evt] = [];
    listeners[evt].push(fn);
  },
  removeEventListener() {}
};
global.window = {
  location: { hash: '' },
  innerHeight: 800,
  innerWidth: 1200,
  addEventListener(evt, fn) {
    if (!listeners[evt]) listeners[evt] = [];
    listeners[evt].push(fn);
  }
};
global.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {}
};
global.Event = class MockEvent {
  constructor(type, opts = {}) {
    this.type = type;
    this.bubbles = opts.bubbles || false;
  }
  preventDefault() {}
  stopPropagation() {}
};

// Mock DB
global.DB = {
  getCategories: () => [{ id: 'cat1', name: 'Percetakan' }],
  getSubCategories: () => [],
  generateUUID: () => 'uuid-1234',
  getProductById: (id) => {
    return {
      id,
      name: 'Produk Uji Spesifikasi',
      condition: 'used',
      sku: 'SKU-LEGACY-001',
      barcode: '8991234567890',
      brand: 'Songer Creative', // legacy product brand
      product_origin: 'Indonesia (Lokal)', // legacy product origin
      warranty_unit: 'Bulan',
      warranty_duration: '6',
      warranty_period: '6 Bulan',
      warranty_type: 'Garansi Resmi Produsen',
      custom_specs: [
        { title: 'SKU Induk', value: 'SKU-CUSTOM-999' },
        { title: 'Bahan', value: 'Art Paper 260gr' }
      ]
    };
  },
  getSettings: () => ({ store_name: 'Songer Creative' })
};

global.App = {
  showToast: () => {}
};

// Load product-form.js into runtime
require('../js/product-form.js');

test('13. Edit Produk: Data spesifikasi lama tetap dimuat utuh (condition, brand, origin, warranty)', () => {
  const loaded = global.window.ProductForm.loadProductForEdit('prod-test-01');
  assert.strictEqual(loaded, true, 'loadProductForEdit mengembalikan true');
  const state = global.window.ProductForm.getPrimaryState();

  assert.strictEqual(state.condition, 'used', 'Kondisi used harus dimuat');
  assert.strictEqual(state.sku, 'SKU-LEGACY-001', 'SKU lama harus dimuat');
  assert.strictEqual(state.barcode, '8991234567890', 'Barcode lama harus dimuat');
  assert.strictEqual(state.brand, 'Songer Creative', 'Merek tersimpan Songer Creative harus tetap dimuat');
  assert.strictEqual(state.product_origin, 'Indonesia (Lokal)', 'Asal produk tersimpan Indonesia (Lokal) harus tetap dimuat');
  assert.strictEqual(state.warranty_unit, 'Bulan', 'Masa garansi satuan Bulan harus dimuat');
  assert.strictEqual(state.warranty_duration, '6', 'Durasi garansi 6 harus dimuat');
  assert.strictEqual(state.warranty_type, 'Garansi Resmi Produsen', 'Jenis garansi harus dimuat');
  assert.strictEqual(state.custom_specs.length, 2, 'Custom specs lama harus dimuat utuh');
  assert.strictEqual(state.custom_specs[0].title, 'SKU Induk', 'Data custom spec SKU Induk lama tidak terhapus');
});

test('14. Inisialisasi Tambah Produk baru: State awal bersih', () => {
  global.window.ProductForm.initCreate();
  const state = global.window.ProductForm.getPrimaryState();
  assert.strictEqual(state.brand, '', 'Merek produk baru harus kosong');
  assert.strictEqual(state.product_origin, '', 'Asal produk produk baru harus kosong');
  assert.strictEqual(state.warranty_unit, 'Tidak Ada Garansi', 'Default garansi Tidak Ada Garansi');
});

console.log('\n================================================================');
console.log('HASIL PENGUJIAN: SEMUA 14 SKENARIO SPESIFIKASI PRODUK BERHASIL 100%!');
console.log('================================================================');
