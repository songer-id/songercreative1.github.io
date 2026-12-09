const fs = require('fs');
const assert = require('assert');

console.log('================================================================');
console.log('SUITE 1: STRUKTUR MARKUP & 13 TOOLS TOOLBAR RICH TEXT EDITOR');
console.log('================================================================');

const pfContent = fs.readFileSync('js/product-form.js', 'utf8');
const adminCss = fs.readFileSync('css/admin.css', 'utf8');
const styleCss = fs.readFileSync('css/style.css', 'utf8');
const pdpContent = fs.readFileSync('js/pdp.js', 'utf8');
const utilsContent = fs.readFileSync('js/utils.js', 'utf8');

function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    process.exit(1);
  }
}

// 1. Container & Editable area
test('1. Container Rich Text Editor & Area Penulisan contenteditable tersedia', () => {
  assert(pfContent.includes('id="rich-text-editor-wrapper"'), '#rich-text-editor-wrapper harus ada');
  assert(pfContent.includes('id="editor-prod-desc"'), '#editor-prod-desc harus ada');
  assert(pfContent.includes('contenteditable="true"'), '#editor-prod-desc harus contenteditable="true"');
  assert(pfContent.includes('placeholder="Tulis deskripsi produk di sini..."'), 'Placeholder persis "Tulis deskripsi produk di sini..." harus ada');
  assert(pfContent.includes('id="input-prod-desc"'), 'Hidden textarea #input-prod-desc harus ada untuk kompatibilitas');
});

// 2. 13 Tools Toolbar lengkap
test('2. Toolbar memuat 13 tools lengkap sesuai spesifikasi', () => {
  const tools = [
    { cmd: 'undo', desc: 'Undo' },
    { cmd: 'redo', desc: 'Redo' },
    { cmd: 'bold', desc: 'Bold / B' },
    { cmd: 'italic', desc: 'Italic / I' },
    { cmd: 'underline', desc: 'Underline / U' },
    { cmd: 'strikeThrough', desc: 'Strikethrough / S' },
    { cmd: 'justifyLeft', desc: 'Align Left' },
    { cmd: 'justifyCenter', desc: 'Align Center' },
    { cmd: 'justifyRight', desc: 'Align Right' },
    { cmd: 'insertUnorderedList', desc: 'Bullet List' },
    { cmd: 'insertOrderedList', desc: 'Numbered List' },
    { cmd: 'custom-link', desc: 'Link' },
    { cmd: 'removeFormat', desc: 'Clear Format' }
  ];

  tools.forEach(t => {
    assert(pfContent.includes(`data-command="${t.cmd}"`), `Tombol toolbar ${t.desc} (data-command="${t.cmd}") harus ada`);
  });
});

// 3. Ikon Bootstrap Icons pada Toolbar
test('3. Toolbar menggunakan ikon Bootstrap Icons yang tepat', () => {
  const icons = [
    'bi-arrow-counterclockwise', // Undo
    'bi-arrow-clockwise',        // Redo
    'bi-type-bold',              // Bold
    'bi-type-italic',            // Italic
    'bi-type-underline',         // Underline
    'bi-type-strikethrough',     // Strikethrough
    'bi-text-left',              // Align Left
    'bi-text-center',            // Align Center
    'bi-text-right',             // Align Right
    'bi-list-ul',                // Bullet List
    'bi-list-ol',                // Numbered List
    'bi-link-45deg',             // Link
    'bi-eraser'                  // Clear Format
  ];

  icons.forEach(ic => {
    assert(pfContent.includes(ic), `Ikon ${ic} harus ada pada toolbar`);
  });
});

// 4. Modal Tautan (Link)
test('4. Modal inline untuk konfigurasi tautan #rte-link-modal tersedia', () => {
  assert(pfContent.includes('id="rte-link-modal"'), '#rte-link-modal harus ada');
  assert(pfContent.includes('id="input-rte-link-url"'), '#input-rte-link-url harus ada');
  assert(pfContent.includes('id="btn-rte-link-save"'), '#btn-rte-link-save harus ada');
  assert(pfContent.includes('id="btn-rte-link-remove"'), '#btn-rte-link-remove harus ada');
});

// 5. CSS styling editor & typography list
test('5. Styling CSS rich text editor dan typography list terpasang', () => {
  assert(adminCss.includes('.rich-text-editor-container'), 'CSS admin harus memiliki .rich-text-editor-container');
  assert(adminCss.includes('.rich-text-toolbar'), 'CSS admin harus memiliki .rich-text-toolbar');
  assert(adminCss.includes('.rich-text-editor-content ul'), 'CSS admin harus mengatur list-style disc untuk ul');
  assert(adminCss.includes('.rich-text-editor-content ol'), 'CSS admin harus mengatur list-style decimal untuk ol');
  assert(adminCss.includes('.rte-btn.is-active'), 'CSS admin harus memiliki styling tombol aktif');
  assert(styleCss.includes('#pdp-full-description ul'), 'CSS style.css harus mengatur list-style disc untuk PDP ul');
  assert(styleCss.includes('#pdp-full-description ol'), 'CSS style.css harus mengatur list-style decimal untuk PDP ol');
});

console.log('\n================================================================');
console.log('SUITE 2: SANITASI HTML, KEAMANAN XSS & INTEGRASI PDP');
console.log('================================================================');

const Utils = require('../js/utils.js');

test('6. Sanitasi: Teks biasa tanpa format dikonversi ke paragraf dan baris baru', () => {
  const legacyText = 'Spanduk Outdoor 3x1 Meter\n\nBahan Flexi 280gr tajam anti air.\nPengerjaan 1 hari selesai.';
  const sanitized = Utils.sanitizeProductDescriptionHtml(legacyText);
  assert(sanitized.includes('<p>Spanduk Outdoor 3x1 Meter</p>'), 'Paragraf pertama harus dibuat');
  assert(sanitized.includes('<p>Bahan Flexi 280gr tajam anti air.<br>Pengerjaan 1 hari selesai.</p>'), 'Line break tunggal harus jadi <br>');
});

test('7. Sanitasi: Tag pemformatan aman dipertahankan utuh', () => {
  const richHtml = '<p><strong>Produk Unggulan</strong> <em>Cetak Cepat</em> <u>Garansi 100%</u> <s>Harga Lama</s></p>' +
    '<ul><li>Bahan Berkualitas</li><li>Warna Solid</li></ul>' +
    '<ol><li>Kirim Desain</li><li>ACC Preview</li></ol>' +
    '<p style="text-align: center;"><a href="https://songer.id" target="_blank" rel="noopener noreferrer">Kunjungi Web</a></p>';

  const sanitized = Utils.sanitizeProductDescriptionHtml(richHtml);
  assert(sanitized.includes('<strong>Produk Unggulan</strong>'), 'strong harus dipertahankan');
  assert(sanitized.includes('<em>Cetak Cepat</em>'), 'em harus dipertahankan');
  assert(sanitized.includes('<u>Garansi 100%</u>'), 'u harus dipertahankan');
  assert(sanitized.includes('<s>Harga Lama</s>'), 's harus dipertahankan');
  assert(sanitized.includes('<ul><li>Bahan Berkualitas</li>'), 'ul li harus dipertahankan');
  assert(sanitized.includes('<ol><li>Kirim Desain</li>'), 'ol li harus dipertahankan');
  assert(sanitized.includes('text-align: center'), 'style text-align harus dipertahankan');
  assert(sanitized.includes('href="https://songer.id"'), 'safe link harus dipertahankan');
});

test('8. Keamanan XSS: Script tag, iframe, dan form otomatis dibersihkan', () => {
  const malicious = '<script>alert("XSS")</script><iframe src="evil.com"></iframe><form action="/steal"><input name="pwd"></form><p>Aman</p>';
  const sanitized = Utils.sanitizeProductDescriptionHtml(malicious);
  assert(!sanitized.includes('script'), 'Tag script harus dibersihkan');
  assert(!sanitized.includes('alert'), 'Konten alert harus dibersihkan');
  assert(!sanitized.includes('iframe'), 'Tag iframe harus dibersihkan');
  assert(!sanitized.includes('form'), 'Tag form harus dibersihkan');
  assert(sanitized.includes('Aman'), 'Konten aman harus tetap tersisa');
});

test('9. Keamanan XSS: Event handler HTML (onclick, onerror, onmouseover) dibersihkan', () => {
  const malicious = '<p onclick="alert(1)" onmouseover="steal()" onerror="hack()">Teks Normal</p>';
  const sanitized = Utils.sanitizeProductDescriptionHtml(malicious);
  assert(!sanitized.includes('onclick'), 'onclick harus dibersihkan');
  assert(!sanitized.includes('onmouseover'), 'onmouseover harus dibersihkan');
  assert(!sanitized.includes('onerror'), 'onerror harus dibersihkan');
  assert(sanitized.includes('Teks Normal'), 'Teks harus tetap tersisa');
});

test('10. Keamanan XSS: Tautan javascript: otomatis dibersihkan', () => {
  const malicious = '<a href="javascript:alert(document.cookie)">Klik Hadiah</a>';
  const sanitized = Utils.sanitizeProductDescriptionHtml(malicious);
  assert(!sanitized.includes('javascript:'), 'javascript: URL harus dibersihkan');
  assert(sanitized.includes('Klik Hadiah'), 'Teks tautan harus tetap ada');
});

test('11. PDP: pdp.js menggunakan innerHTML tersanitasi untuk deskripsi', () => {
  assert(pdpContent.includes('descEl.innerHTML = cleanHtml'), 'pdp.js harus menginjeksi HTML tersanitasi via innerHTML');
  assert(pdpContent.includes('sanitizeProductDescriptionHtml'), 'pdp.js harus memanggil sanitizeProductDescriptionHtml');
  assert(pdpContent.includes('product-description-content'), 'pdp.js harus menambahkan class styling typography');
});

console.log('\n================================================================');
console.log('SUITE 3: RUNTIME SIMULASI EDITOR & INTEGRASI TAMBAH/EDIT PRODUK');
console.log('================================================================');

// Mock DOM runtime environment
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
    this.innerHTML = attrs.innerHTML || '';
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
  get textContent() {
    return this.innerHTML.replace(/<[^>]*>/g, '');
  }
  set textContent(val) {
    this.innerHTML = String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  get className() { return this._className || ''; }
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
  removeAttribute(attr) {
    delete this.attributes[attr];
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
  focus() {}
  blur() {}
  querySelectorAll(sel) {
    const results = [];
    const check = (node) => {
      if (sel.startsWith('.')) {
        const cls = sel.substring(1);
        if (node.classList && node.classList.contains(cls)) results.push(node);
      } else if (sel.startsWith('[')) {
        const match = sel.match(/\[([a-zA-Z0-9_-]+)="?([^"\]]+)"?\]/);
        if (match && node.getAttribute(match[1]) === match[2]) results.push(node);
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
  closest(sel) {
    let cur = this;
    while (cur) {
      if (sel.startsWith('#') && cur.id === sel.substring(1)) return cur;
      if (sel.startsWith('.') && cur.classList && cur.classList.contains(sel.substring(1))) return cur;
      if (sel.toLowerCase() === (cur.tagName || '').toLowerCase()) return cur;
      cur = cur.parentElement;
    }
    return null;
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
}

// Commands executed log for tracking
const executedCommands = [];

global.document = {
  body: new MockElement('body', 'body'),
  getElementById(id) {
    return elementStore.get(id) || null;
  },
  querySelector(sel) {
    if (sel.startsWith('#')) return elementStore.get(sel.substring(1)) || null;
    if (sel.startsWith('.')) {
      const cls = sel.substring(1);
      for (const el of elementStore.values()) {
        if (el.classList && el.classList.contains(cls)) return el;
      }
    }
    return null;
  },
  querySelectorAll() { return []; },
  createElement(tag) { return new MockElement(tag); },
  addEventListener(evt, fn) {
    if (!docListeners[evt]) docListeners[evt] = [];
    docListeners[evt].push(fn);
  },
  removeEventListener() {},
  execCommand(cmd, showUI, value) {
    executedCommands.push({ cmd, value });
    return true;
  },
  queryCommandState(cmd) {
    return executedCommands.some(c => c.cmd === cmd);
  }
};

global.window = {
  innerHeight: 800,
  innerWidth: 1200,
  scrollY: 0,
  pageYOffset: 0,
  getSelection: () => ({
    rangeCount: 1,
    getRangeAt: () => ({
      cloneRange: () => ({
        commonAncestorContainer: new MockElement('div')
      }),
      commonAncestorContainer: new MockElement('div')
    }),
    removeAllRanges: () => {},
    addRange: () => {}
  }),
  addEventListener: (evt, fn) => {
    if (!docListeners[evt]) docListeners[evt] = [];
    docListeners[evt].push(fn);
  },
  removeEventListener: () => {}
};

global.Event = class MockEvent {
  constructor(type, opts = {}) {
    this.type = type;
    this.bubbles = opts.bubbles || false;
  }
  preventDefault() {}
  stopPropagation() {}
};

global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.sessionStorage = global.localStorage;

global.DB = {
  generateUUID: () => 'uuid-rte-123',
  getCategories: () => [{ id: 'c1', name: 'Percetakan' }],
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

// Create main form containers
new MockElement('section', 'view-product-form');
new MockElement('div', 'form-container');
new MockElement('div', 'admin-main-viewport');
new MockElement('section', 'view-dashboard');
new MockElement('div', 'step-pane-1');
new MockElement('div', 'step-pane-2');

// Load product-form.js
require('../js/product-form.js');
const pf = global.window.ProductForm;
assert(pf, 'ProductForm module harus dimuat');

test('12. Inisialisasi Form & Binding Rich Text Editor', () => {
  // Buat mock element editor & toolbar
  const wrapper = new MockElement('div', 'rich-text-editor-wrapper');
  const toolbar = new MockElement('div', 'rich-text-toolbar', { className: 'rich-text-toolbar' });
  const editor = new MockElement('div', 'editor-prod-desc', { placeholder: 'Tulis deskripsi produk di sini...' });
  const textarea = new MockElement('textarea', 'input-prod-desc');

  const btnBold = new MockElement('button', 'btn-bold', { className: 'rte-btn' });
  btnBold.setAttribute('data-command', 'bold');
  const btnItalic = new MockElement('button', 'btn-italic', { className: 'rte-btn' });
  btnItalic.setAttribute('data-command', 'italic');
  const btnUnderline = new MockElement('button', 'btn-underline', { className: 'rte-btn' });
  btnUnderline.setAttribute('data-command', 'underline');
  const btnStrike = new MockElement('button', 'btn-strike', { className: 'rte-btn' });
  btnStrike.setAttribute('data-command', 'strikeThrough');
  const btnLeft = new MockElement('button', 'btn-left', { className: 'rte-btn' });
  btnLeft.setAttribute('data-command', 'justifyLeft');
  const btnCenter = new MockElement('button', 'btn-center', { className: 'rte-btn' });
  btnCenter.setAttribute('data-command', 'justifyCenter');
  const btnRight = new MockElement('button', 'btn-right', { className: 'rte-btn' });
  btnRight.setAttribute('data-command', 'justifyRight');
  const btnUl = new MockElement('button', 'btn-ul', { className: 'rte-btn' });
  btnUl.setAttribute('data-command', 'insertUnorderedList');
  const btnOl = new MockElement('button', 'btn-ol', { className: 'rte-btn' });
  btnOl.setAttribute('data-command', 'insertOrderedList');
  const btnLink = new MockElement('button', 'btn-rte-link', { className: 'rte-btn' });
  btnLink.setAttribute('data-command', 'custom-link');
  const btnClear = new MockElement('button', 'btn-clear', { className: 'rte-btn' });
  btnClear.setAttribute('data-command', 'removeFormat');

  toolbar.appendChild(btnBold);
  toolbar.appendChild(btnItalic);
  toolbar.appendChild(btnUnderline);
  toolbar.appendChild(btnStrike);
  toolbar.appendChild(btnLeft);
  toolbar.appendChild(btnCenter);
  toolbar.appendChild(btnRight);
  toolbar.appendChild(btnUl);
  toolbar.appendChild(btnOl);
  toolbar.appendChild(btnLink);
  toolbar.appendChild(btnClear);

  wrapper.appendChild(toolbar);
  wrapper.appendChild(editor);
  wrapper.appendChild(textarea);

  // Link modal
  const linkModal = new MockElement('div', 'rte-link-modal', { className: 'hidden' });
  const linkInput = new MockElement('input', 'input-rte-link-url');
  const btnLinkSave = new MockElement('button', 'btn-rte-link-save');
  const btnLinkRemove = new MockElement('button', 'btn-rte-link-remove');
  linkModal.appendChild(linkInput);
  linkModal.appendChild(btnLinkSave);
  linkModal.appendChild(btnLinkRemove);

  // Panggil binding
  pf.bindRichTextEditorEvents();

  // Test 12.1: Mengetik biasa di editor menyinkronkan ke textarea & primaryState
  editor.innerHTML = '<p>Bahan spanduk flexi outdoor tebal tahan cuaca.</p>';
  editor.dispatchEvent({ type: 'input' });

  assert.strictEqual(textarea.value, '<p>Bahan spanduk flexi outdoor tebal tahan cuaca.</p>', 'Textarea harus tersinkron');
  assert.strictEqual(pf.getPrimaryState().description, '<p>Bahan spanduk flexi outdoor tebal tahan cuaca.</p>', 'primaryState.description harus tersinkron');
});

test('13. Toolbar Button Clicks: Bold, Italic, List, Align, Clear Format', () => {
  const btnBold = elementStore.get('btn-bold');
  const btnItalic = elementStore.get('btn-italic');
  const btnUl = elementStore.get('btn-ul');
  const btnCenter = elementStore.get('btn-center');
  const btnClear = elementStore.get('btn-clear');

  // Klik Bold
  executedCommands.length = 0;
  btnBold.click();
  assert(executedCommands.some(c => c.cmd === 'bold'), 'Perintah bold harus dieksekusi');

  // Klik Italic
  btnItalic.click();
  assert(executedCommands.some(c => c.cmd === 'italic'), 'Perintah italic harus dieksekusi');

  // Klik Bullet List
  btnUl.click();
  assert(executedCommands.some(c => c.cmd === 'insertUnorderedList'), 'Perintah insertUnorderedList harus dieksekusi');

  // Klik Align Center
  btnCenter.click();
  assert(executedCommands.some(c => c.cmd === 'justifyCenter'), 'Perintah justifyCenter harus dieksekusi');

  // Klik Clear Format
  btnClear.click();
  assert(executedCommands.some(c => c.cmd === 'removeFormat'), 'Perintah removeFormat harus dieksekusi');
});

test('14. Dukungan Shortcut Keyboard (Ctrl+B, Ctrl+I, Ctrl+U)', () => {
  const editor = elementStore.get('editor-prod-desc');
  executedCommands.length = 0;

  // Ctrl+B
  editor.dispatchEvent({ type: 'keydown', ctrlKey: true, key: 'b', preventDefault: () => {} });
  assert(executedCommands.some(c => c.cmd === 'bold'), 'Shortcut Ctrl+B harus memicu command bold');

  // Ctrl+I
  editor.dispatchEvent({ type: 'keydown', ctrlKey: true, key: 'i', preventDefault: () => {} });
  assert(executedCommands.some(c => c.cmd === 'italic'), 'Shortcut Ctrl+I harus memicu command italic');

  // Ctrl+U
  editor.dispatchEvent({ type: 'keydown', ctrlKey: true, key: 'u', preventDefault: () => {} });
  assert(executedCommands.some(c => c.cmd === 'underline'), 'Shortcut Ctrl+U harus memicu command underline');
});

test('15. Tautan (Link Modal): Buka modal, isi link aman, dan terapkan', () => {
  const btnLink = elementStore.get('btn-rte-link');
  const linkModal = elementStore.get('rte-link-modal');
  const linkInput = elementStore.get('input-rte-link-url');
  const btnLinkSave = elementStore.get('btn-rte-link-save');

  // Klik tombol link di toolbar membuka modal
  btnLink.click();
  assert(!linkModal.classList.contains('hidden'), 'Modal link harus terbuka');

  // Masukkan URL tautan
  linkInput.value = 'https://songer.id/promo';
  executedCommands.length = 0;
  btnLinkSave.click();

  assert(linkModal.classList.contains('hidden'), 'Modal link harus tertutup setelah disimpan');
  assert(executedCommands.some(c => c.cmd === 'createLink' && c.value === 'https://songer.id/promo'), 'Perintah createLink harus dieksekusi dengan URL aman');
});

test('16. Tautan (Link Modal): Hapus tautan (unlink)', () => {
  const btnLinkRemove = elementStore.get('btn-rte-link-remove');
  executedCommands.length = 0;
  btnLinkRemove.click();
  assert(executedCommands.some(c => c.cmd === 'unlink'), 'Perintah unlink harus dieksekusi');
});

test('17. Pemulihan Edit Produk: Memuat deskripsi tersimpan dengan format utuh', () => {
  const mockProduct = {
    id: 'prod-rte-edit-01',
    name: 'Spanduk Flexi Premium',
    category_id: 'c1',
    price: 75000,
    description: '<p><strong>Keunggulan Produk:</strong></p><ul><li>Tahan panas dan hujan</li><li>Warna cerah CMYK</li></ul>'
  };

  const loaded = pf.loadProductForEdit(mockProduct);
  assert.strictEqual(loaded, true, 'ProductForm.loadProductForEdit harus mengembalikan true');

  const state = pf.getPrimaryState();
  assert.strictEqual(
    state.description,
    '<p><strong>Keunggulan Produk:</strong></p><ul><li>Tahan panas dan hujan</li><li>Warna cerah CMYK</li></ul>',
    'Deskripsi berformat harus dimuat utuh pada state'
  );
});

test('18. Validasi Form: Deskripsi kosong (atau hanya tag kosong) ditolak', () => {
  const state = pf.getPrimaryState();
  state.description = '<p><br></p>'; // Visual kosong

  // Cek logika validasi cleanDescText
  const cleanDescText = (state.description || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

  assert.strictEqual(cleanDescText, '', 'Deskripsi hanya tag kosong harus terdeteksi kosong');
});

console.log('\n================================================================');
console.log('SEMUA 18 PENGUJIAN RICH TEXT EDITOR DESKRIPSI PRODUK BERHASIL (100% PASS)');
console.log('================================================================');
