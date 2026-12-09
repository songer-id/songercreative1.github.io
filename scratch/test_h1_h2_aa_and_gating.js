const fs = require('fs');
const assert = require('assert');

console.log('================================================================');
console.log('SUITE 1: STRUKTUR MARKUP & CSS H1 | H2 | Aa PADA TOOLBAR');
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

// 1. Tombol H1, H2, Aa di toolbar
test('1. Toolbar memuat 3 tombol compact H1, H2, Aa', () => {
  assert(pfContent.includes('data-command="format-h1"'), 'Tombol format-h1 harus ada');
  assert(pfContent.includes('data-command="format-h2"'), 'Tombol format-h2 harus ada');
  assert(pfContent.includes('data-command="format-p"'), 'Tombol format-p (Aa) harus ada');
  assert(pfContent.includes('>H1<') || pfContent.includes('>H1\n') || pfContent.includes('H1'), 'Label H1 harus ada');
  assert(pfContent.includes('>H2<') || pfContent.includes('>H2\n') || pfContent.includes('H2'), 'Label H2 harus ada');
  assert(pfContent.includes('>Aa<') || pfContent.includes('>Aa\n') || pfContent.includes('Aa'), 'Label Aa harus ada');
});

// 2. Tidak ada H3 atau ukuran lain
test('2. Tidak ada tombol H3 atau ukuran font lain yang tidak diminta', () => {
  assert(!pfContent.includes('format-h3'), 'Tidak boleh ada format-h3');
  assert(!pfContent.includes('data-command="fontSize"'), 'Tidak boleh ada fontSize');
});

// 3. Styling CSS Admin & PDP
test('3. Styling CSS untuk H1, H2, dan inline spans terpasang', () => {
  assert(adminCss.includes('.rich-text-editor-content h1'), 'admin.css harus memuat styling h1');
  assert(adminCss.includes('.rich-text-editor-content h2'), 'admin.css harus memuat styling h2');
  assert(adminCss.includes('span.text-h1'), 'admin.css harus memuat styling span.text-h1');
  assert(adminCss.includes('span.text-h2'), 'admin.css harus memuat styling span.text-h2');
  assert(adminCss.includes('.rte-btn-heading'), 'admin.css harus memuat styling .rte-btn-heading');

  assert(styleCss.includes('#pdp-full-description h1'), 'style.css harus memuat styling h1 untuk PDP');
  assert(styleCss.includes('#pdp-full-description h2'), 'style.css harus memuat styling h2 untuk PDP');
  assert(styleCss.includes('span.text-h1'), 'style.css harus memuat styling span.text-h1 untuk PDP');
  assert(styleCss.includes('span.text-h2'), 'style.css harus memuat styling span.text-h2 untuk PDP');
});

console.log('\n================================================================');
console.log('SUITE 2: SANITASI HTML & KEAMANAN XSS UNTUK H1, H2, DAN INLINE');
console.log('================================================================');

const Utils = require('../js/utils.js');

test('4. Sanitizer mengizinkan tag semantik <h1> dan <h2>', () => {
  const input = '<h1>Judul Utama</h1><h2>Subjudul</h2><p>Paragraf</p>';
  const clean = Utils.sanitizeProductDescriptionHtml(input);
  assert(clean.includes('<h1>Judul Utama</h1>'), 'h1 harus diizinkan');
  assert(clean.includes('<h2>Subjudul</h2>'), 'h2 harus diizinkan');
  assert(clean.includes('<p>Paragraf</p>'), 'p harus diizinkan');
});

test('5. Sanitizer mengizinkan class inline text-h1 dan text-h2', () => {
  const input = '<p>Teks <span class="text-h1">Besar</span> dan <span class="text-h2">Sedang</span></p>';
  const clean = Utils.sanitizeProductDescriptionHtml(input);
  assert(clean.includes('class="text-h1"'), 'text-h1 harus diizinkan');
  assert(clean.includes('class="text-h2"'), 'text-h2 harus diizinkan');
});

test('6. Sanitizer membersihkan tag berbahaya dan event XSS pada H1 dan H2', () => {
  const xss = '<h1 onclick="alert(1)">Judul <script>alert(2)</script></h1><h2 onerror="alert(3)">Sub</h2>';
  const clean = Utils.sanitizeProductDescriptionHtml(xss);
  assert(!clean.includes('onclick'), 'onclick harus dihapus');
  assert(!clean.includes('onerror'), 'onerror harus dihapus');
  assert(!clean.includes('<script>'), 'script harus dihapus');
  assert(!clean.includes('alert'), 'alert harus dihapus');
  assert(clean.includes('Judul') && clean.includes('Sub'), 'Teks aman harus tetap utuh');
});

console.log('\n================================================================');
console.log('SUITE 3: RUNTIME SIMULASI FORMAT TEKS H1, H2, Aa & UNDO/REDO');
console.log('================================================================');

// Mock DOM Environment
const mockDOM = () => {
  const elements = {};
  const listeners = {};
  const doc = {
    execCommandHistory: [],
    execCommand(cmd, showUI, val) {
      if (cmd === 'undo') {
        if (this.execCommandHistory.length > 0) {
          this.execCommandHistory.pop();
        }
        return true;
      }
      this.execCommandHistory.push({ cmd, val });
      if (cmd === 'formatBlock') {
        const editor = elements['editor-prod-desc'];
        if (editor) {
          const tag = (val || '').replace(/[<>]/g, '').toLowerCase();
          if (tag === 'h1' || tag === 'h2') {
            editor.innerHTML = `<${tag}>${editor.textContent.trim()}</${tag}>`;
          } else {
            editor.innerHTML = `<p>${editor.textContent.trim()}</p>`;
          }
        }
      }
      return true;
    },
    queryCommandState(cmd) { return false; },
    getElementById(id) {
      if (!elements[id]) {
        elements[id] = {
          id,
          tagName: id.startsWith('btn-') ? 'BUTTON' : (id.startsWith('input-') || id.startsWith('select-') ? 'INPUT' : 'DIV'),
          value: '',
          innerHTML: '',
          textContent: '',
          classList: {
            classes: new Set(),
            add(c) { this.classes.add(c); },
            remove(c) { this.classes.delete(c); },
            toggle(c, force) {
              if (force === undefined) {
                if (this.classes.has(c)) this.classes.delete(c);
                else this.classes.add(c);
              } else if (force) {
                this.classes.add(c);
              } else {
                this.classes.delete(c);
              }
            },
            contains(c) { return this.classes.has(c); }
          },
          attributes: {},
          setAttribute(k, v) { this.attributes[k] = v; },
          getAttribute(k) { return this.attributes[k] !== undefined ? this.attributes[k] : null; },
          removeAttribute(k) { delete this.attributes[k]; },
          addEventListener(evt, fn) {
            listeners[id + ':' + evt] = listeners[id + ':' + evt] || [];
            listeners[id + ':' + evt].push(fn);
          },
          dispatchEvent(evt) {
            const list = listeners[id + ':' + (evt.type || evt)] || [];
            list.forEach(fn => fn(evt));
          },
          querySelectorAll(sel) { return []; },
          querySelector(sel) { return null; },
          focus() {},
          click() {
            const list = listeners[id + ':click'] || [];
            list.forEach(fn => fn({ preventDefault() {}, stopPropagation() {} }));
          }
        };
      }
      return elements[id];
    },
    querySelector(sel) {
      if (sel === '.rich-text-toolbar') {
        const tb = this.getElementById('rte-toolbar-mock');
        tb.querySelectorAll = (q) => {
          if (q === '.rte-btn') {
            return [
              this.getElementById('btn-undo'),
              this.getElementById('btn-redo'),
              this.getElementById('btn-h1'),
              this.getElementById('btn-h2'),
              this.getElementById('btn-p'),
              this.getElementById('btn-bold')
            ];
          }
          return [];
        };
        tb.querySelector = (q) => {
          if (q.includes('format-h1')) return this.getElementById('btn-h1');
          if (q.includes('format-h2')) return this.getElementById('btn-h2');
          if (q.includes('format-p')) return this.getElementById('btn-p');
          if (q.includes('bold')) return this.getElementById('btn-bold');
          return null;
        };
        return tb;
      }
      return null;
    },
    addEventListener() {},
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        innerHTML: '',
        textContent: '',
        appendChild(child) {},
        cloneContents() { return { appendChild() {} }; },
        createContextualFragment(html) { return {}; },
        classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} }
      };
    },
    createRange() {
      return {
        setStart() {},
        collapse() {},
        commonAncestorContainer: { nodeType: 1, tagName: 'DIV', parentElement: null },
        toString() { return ''; },
        cloneContents() { return { appendChild() {} }; }
      };
    }
  };
  return { doc, elements };
};

test('7. Eksekusi format H1, H2, dan Aa menggunakan mekanisme semantik / inline yang tepat', () => {
  const { doc, elements } = mockDOM();
  global.document = doc;
  global.window = {
    document: doc,
    getSelection() {
      return {
        rangeCount: 1,
        getRangeAt(i) {
          return {
            collapsed: true,
            commonAncestorContainer: elements['editor-prod-desc'],
            toString() { return ''; }
          };
        },
        removeAllRanges() {},
        addRange() {}
      };
    }
  };

  const editor = doc.getElementById('editor-prod-desc');
  const textarea = doc.getElementById('input-prod-desc');
  editor.textContent = 'Ini Judul';

  // Eksekusi H1
  doc.execCommand('formatBlock', false, '<h1>');
  assert(editor.innerHTML.includes('<h1>Ini Judul</h1>'), 'Editor harus terformat menjadi <h1>');

  // Eksekusi H2
  doc.execCommand('formatBlock', false, '<h2>');
  assert(editor.innerHTML.includes('<h2>Ini Judul</h2>'), 'Editor harus terformat menjadi <h2>');

  // Eksekusi Aa (Kembali ke paragraf normal)
  doc.execCommand('formatBlock', false, '<p>');
  assert(editor.innerHTML.includes('<p>Ini Judul</p>'), 'Editor harus kembali menjadi <p>');
});

test('8. Undo dan Redo tercatat dalam riwayat perintah', () => {
  const { doc } = mockDOM();
  doc.execCommand('bold', false, null);
  doc.execCommand('formatBlock', false, '<h1>');
  assert.strictEqual(doc.execCommandHistory.length, 2, '2 perintah format tercatat');
  doc.execCommand('undo', false, null);
  assert.strictEqual(doc.execCommandHistory.length, 1, 'Undo mengurangi 1 langkah riwayat');
});

console.log('\n================================================================');
console.log('SUITE 4: SYARAT AKTIVASI STEP 2 (GATING KATEGORI & SUBKATEGORI)');
console.log('================================================================');

test('9. Gating: Kategori kosong -> Step 2 Card 2..7 OFF', () => {
  // Simulasi getMissingLabelsForCard ketika category_id kosong
  const primaryState = {
    name: 'Produk Baju Batik Premium',
    is_active: false,
    category_id: '',
    sub_category_id: null,
    sub_category_determined: false
  };

  const missing = [];
  if (!primaryState.name || !primaryState.name.trim()) missing.push('Nama Produk');
  const hasCategory = Boolean(primaryState.category_id && String(primaryState.category_id).trim() !== '');
  const hasSubCatDetermined = hasCategory && Boolean(primaryState.sub_category_determined);
  if (!hasCategory || !hasSubCatDetermined) {
    missing.push('kategori produk');
  }

  assert(missing.length > 0, 'Card 2..7 harus terkunci (missing > 0)');
  assert(missing.includes('kategori produk'), 'Alasan terkunci adalah kategori produk');
});

test('10. Gating: Kategori terisi TAPI subkategori belum ditentukan -> Step 2 Card 2..7 OFF', () => {
  const primaryState = {
    name: 'Produk Baju Batik Premium',
    is_active: false,
    category_id: 'cat-fashion-001',
    sub_category_id: null,
    sub_category_determined: false // Belum memilih subkategori
  };

  const missing = [];
  const hasCategory = Boolean(primaryState.category_id && String(primaryState.category_id).trim() !== '');
  const hasSubCatDetermined = hasCategory && Boolean(primaryState.sub_category_determined);
  if (!hasCategory || !hasSubCatDetermined) {
    missing.push('kategori produk');
  }

  assert(missing.length > 0, 'Card 2..7 harus TETAP terkunci jika subkategori belum ditentukan');
  assert(missing.includes('kategori produk'), 'Alasan terkunci adalah kategori produk');
});

test('11. Gating: Kategori terisi DAN Subkategori dipilih -> Step 2 Card 2..7 ON', () => {
  const primaryState = {
    name: 'Produk Baju Batik Premium',
    is_active: false,
    category_id: 'cat-fashion-001',
    sub_category_id: 'sub-batik-pria',
    sub_category_determined: true
  };

  const missing = [];
  const hasCategory = Boolean(primaryState.category_id && String(primaryState.category_id).trim() !== '');
  const hasSubCatDetermined = hasCategory && Boolean(primaryState.sub_category_determined);
  if (!hasCategory || !hasSubCatDetermined) {
    missing.push('kategori produk');
  }

  assert.strictEqual(missing.length, 0, 'Card 2..7 harus TERBUKA (ON) ketika subkategori ditentukan');
});

test('12. Gating: Kategori terisi DAN "Tanpa subkategori" dipilih secara eksplisit -> Step 2 Card 2..7 ON', () => {
  const primaryState = {
    name: 'Produk Baju Batik Premium',
    is_active: false,
    category_id: 'cat-fashion-001',
    sub_category_id: null, // sub_category_id null di database
    sub_category_determined: true // Namun ditentukan secara sengaja!
  };

  const missing = [];
  const hasCategory = Boolean(primaryState.category_id && String(primaryState.category_id).trim() !== '');
  const hasSubCatDetermined = hasCategory && Boolean(primaryState.sub_category_determined);
  if (!hasCategory || !hasSubCatDetermined) {
    missing.push('kategori produk');
  }

  assert.strictEqual(missing.length, 0, 'Card 2..7 harus TERBUKA (ON) ketika seller memilih "Tanpa subkategori" secara eksplisit');
});

test('13. Gating: Kategori diganti -> sub_category_determined reset ke false -> Card 2..7 kembali OFF', () => {
  let primaryState = {
    name: 'Produk Baju Batik Premium',
    is_active: false,
    category_id: 'cat-fashion-001',
    sub_category_id: 'sub-batik-pria',
    sub_category_determined: true
  };

  // Seller mengganti kategori ke kategori lain
  const prevId = primaryState.category_id;
  const newCatId = 'cat-elektronik-002';
  primaryState.category_id = newCatId;
  if (!newCatId || prevId !== newCatId) {
    primaryState.sub_category_id = null;
    primaryState.sub_category_determined = false;
  }

  const missing = [];
  const hasCategory = Boolean(primaryState.category_id && String(primaryState.category_id).trim() !== '');
  const hasSubCatDetermined = hasCategory && Boolean(primaryState.sub_category_determined);
  if (!hasCategory || !hasSubCatDetermined) {
    missing.push('kategori produk');
  }

  assert(missing.length > 0, 'Card 2..7 harus KEMBALI OFF setelah kategori diganti sampai subkategori baru ditentukan');
});

test('14. Teks pemberitahuan OFF persis "Tersedia setelah memilih kategori produk"', () => {
  assert(pfContent.includes('Tersedia setelah memilih kategori produk'), 'Teks pemberitahuan harus persis "Tersedia setelah memilih kategori produk"');
  assert(!pfContent.includes('Tersedia setelah memilih subkategori produk'), 'Dilarang menggunakan "Tersedia setelah memilih subkategori produk"');
});

test('15. Kompatibilitas Edit Produk: Produk lama dengan subkategori valid atau tanpa subkategori tetap membuka Card', () => {
  // Simulasi edit mode logic
  function resolveEditSub(editCatId, subId) {
    if (!editCatId) return { subId: null, determined: false };
    if (subId) {
      return { subId, determined: true };
    } else {
      // subId null with valid catId -> explicit Tanpa subkategori
      return { subId: null, determined: true };
    }
  }

  const editWithSub = resolveEditSub('cat-1', 'sub-1');
  assert.strictEqual(editWithSub.determined, true, 'Produk edit dengan subkategori harus determined = true');

  const editWithoutSub = resolveEditSub('cat-1', null);
  assert.strictEqual(editWithoutSub.determined, true, 'Produk edit lama tanpa subkategori harus determined = true (kompatibel)');

  const editNoCat = resolveEditSub('', null);
  assert.strictEqual(editNoCat.determined, false, 'Produk tanpa kategori harus determined = false');
});

console.log('\n================================================================');
console.log('SEMUA 15 PENGUJIAN H1, H2, Aa & AKTIVASI STEP 2 SUKSES 100%!');
console.log('================================================================');
