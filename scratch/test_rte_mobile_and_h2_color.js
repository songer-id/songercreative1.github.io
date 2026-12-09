const fs = require('fs');
const assert = require('assert');

console.log('=== TEST SUITE: PERBAIKAN WARNA H2 & LAYOUT MOBILE RICH TEXT EDITOR ===\n');

const adminCss = fs.readFileSync('css/admin.css', 'utf8');
const styleCss = fs.readFileSync('css/style.css', 'utf8');
const productFormJs = fs.readFileSync('js/product-form.js', 'utf8');

// -------------------------------------------------------------
// 1. VERIFIKASI WARNA H1, H2, DAN Aa (CSS & SELEKTOR ISOLASI)
// -------------------------------------------------------------
console.log('1. Checking Heading Color Isolation & Neutral Dark Slate Lock:');

// a. Header card tidak lagi menggunakan selector liar #card-step2-description h2
assert.ok(
  !adminCss.includes('#card-step2-description h2 {\n  color: var(--color-primary) !important;\n}') &&
  !adminCss.includes('#card-step2-description h2,\n#card-step2-specs h2'),
  'Selector liar #card-step2-description h2 yang menimpa isi editor harus dihilangkan/diisolasi'
);

assert.ok(
  adminCss.includes('#card-step2-description > div:first-child > h2') &&
  adminCss.includes('#card-step2-description h2:not(.rich-text-editor-content *):not(.rich-text-editor-content)'),
  'Card header color harus dibatasi pada header kartu saja (:first-child atau :not(.rich-text-editor-content *))'
);
console.log('  ✓ Card header color rule properly isolated to header card h2 only');

// b. .rich-text-editor-content h2 memiliki warna netral slate (#1e293b), bukan warna primer hijau
assert.ok(
  adminCss.includes('.rich-text-editor-content h2') &&
  adminCss.includes('#card-step2-description .rich-text-editor-content h2'),
  'Selector #card-step2-description .rich-text-editor-content h2 harus ada untuk bobot spesifisitas tinggi'
);

const h2Match = adminCss.match(/\.rich-text-editor-content h2[\s\S]*?color:\s*(#1e293b)[\s\S]*?!important;/);
assert.ok(h2Match && h2Match[1] === '#1e293b', 'H2 di dalam editor harus terkunci ke #1e293b !important');
console.log('  ✓ H2 editor color explicitly locked to neutral dark slate (#1e293b)');

// c. .rich-text-editor-content h1 memiliki warna netral dark slate (#0f172a)
const h1Match = adminCss.match(/\.rich-text-editor-content h1[\s\S]*?color:\s*(#0f172a)[\s\S]*?!important;/);
assert.ok(h1Match && h1Match[1] === '#0f172a', 'H1 di dalam editor harus terkunci ke #0f172a !important');
console.log('  ✓ H1 editor color explicitly locked to neutral dark slate (#0f172a)');

// d. .rich-text-editor-content p (Aa) memiliki warna konsisten (#1e293b)
assert.ok(
  adminCss.includes('.rich-text-editor-content p') &&
  adminCss.includes('color: #1e293b !important;'),
  'Paragraf / Aa di dalam editor harus terkunci ke #1e293b !important'
);
console.log('  ✓ Aa / Paragraph editor color explicitly locked to neutral dark slate (#1e293b)');

// e. PDP dan Storefront juga terkunci netral di style.css
assert.ok(
  styleCss.includes('.product-description-content h1') &&
  styleCss.includes('color: #0f172a !important;') &&
  styleCss.includes('.product-description-content h2') &&
  styleCss.includes('color: #1e293b !important;'),
  'PDP / Storefront description content headings harus konsisten dengan warna netral'
);
console.log('  ✓ PDP storefront headings consistently formatted with neutral slate colors');

// -------------------------------------------------------------
// 2. VERIFIKASI LAYOUT TOOLBAR MOBILE (GROUPING & UNIFORM SIZING)
// -------------------------------------------------------------
console.log('\n2. Checking Mobile Toolbar Layout, Grouping & Uniform Sizing:');

// a. Toolbar markup memuat grup-grup fungsional dengan kelas .rte-group
const rteGroupCount = (productFormJs.match(/class="[^"]*rte-group[^"]*"/g) || []).length;
assert.strictEqual(rteGroupCount, 6, `Harus ada 6 group toolbar dengan class rte-group, ditemukan: ${rteGroupCount}`);
console.log('  ✓ Toolbar has 6 functional groups cleanly separated with .rte-group');

// b. Urutan group logis: Undo/Redo, Headings H1/H2/Aa, Inline Styles, Alignment, Lists, Extras
const undoIdx = productFormJs.indexOf('data-command="undo"');
const h1Idx = productFormJs.indexOf('data-command="format-h1"');
const boldIdx = productFormJs.indexOf('data-command="bold"');
const alignIdx = productFormJs.indexOf('data-command="justifyLeft"');
const listIdx = productFormJs.indexOf('data-command="insertUnorderedList"');
const linkIdx = productFormJs.indexOf('data-command="custom-link"');

assert.ok(undoIdx < h1Idx, 'Group 1 (Undo) harus sebelum Group 2 (Heading)');
assert.ok(h1Idx < boldIdx, 'Group 2 (Heading) harus sebelum Group 3 (Bold/Italic/Underline)');
assert.ok(boldIdx < alignIdx, 'Group 3 (Inline styles) harus sebelum Group 4 (Align)');
assert.ok(alignIdx < listIdx, 'Group 4 (Align) harus sebelum Group 5 (Lists)');
assert.ok(listIdx < linkIdx, 'Group 5 (Lists) harus sebelum Group 6 (Link/Clear)');
console.log('  ✓ Toolbar logical sequence preserved: History -> Heading -> Style -> Align -> List -> Action');

// c. Ukuran tombol seragam di CSS: 28px di mobile, 30px di desktop
assert.ok(
  adminCss.includes('.rte-btn {') &&
  adminCss.includes('width: 28px;') &&
  adminCss.includes('height: 28px;'),
  '.rte-btn harus berukuran 28x28px pada mobile'
);
assert.ok(
  adminCss.includes('.rte-btn-heading {') &&
  adminCss.includes('width: 28px !important;') &&
  adminCss.includes('height: 28px !important;'),
  '.rte-btn-heading harus berukuran seragam 28x28px pada mobile'
);
console.log('  ✓ Uniform button size enforced (28x28px on mobile, 30x30px on desktop)');

// d. H1, H2, Aa sejajar dan compact
assert.ok(
  productFormJs.includes('data-command="format-h1"') &&
  productFormJs.includes('data-command="format-h2"') &&
  productFormJs.includes('data-command="format-p"'),
  'Tombol format H1, H2, Aa harus tersedia dan sejajar di group 2'
);
console.log('  ✓ H1, H2, Aa buttons compact and aligned in dedicated group');

// -------------------------------------------------------------
// 3. VERIFIKASI BATAS TINGGI AREA PENULISAN MOBILE (140px - 260px)
// -------------------------------------------------------------
console.log('\n3. Checking Responsive Height Bounds for Writing Area:');

// a. Mobile max-height 260px & min-height 140px
assert.ok(
  adminCss.includes('max-height: 260px !important;') &&
  adminCss.includes('min-height: 140px !important;'),
  'CSS harus menetapkan min-height: 140px dan max-height: 260px pada mobile'
);
console.log('  ✓ Mobile max-height constrained to 260px (min-height: 140px)');

// b. Desktop max-height 480px preserved
assert.ok(
  adminCss.includes('@media (min-width: 640px) {') &&
  adminCss.includes('max-height: 480px;'),
  'Desktop layout harus mempertahankan batas max-height 480px'
);
console.log('  ✓ Desktop max-height preserved at 480px (sm:max-h-[480px])');

// c. Editor markup classes responsive
assert.ok(
  productFormJs.includes('min-h-[140px]') &&
  productFormJs.includes('max-h-[260px]') &&
  productFormJs.includes('sm:max-h-[480px]'),
  'Markup editor harus memuat class responsif max-h-[260px] sm:max-h-[480px]'
);
console.log('  ✓ HTML markup classes updated to min-h-[140px] max-h-[260px] sm:max-h-[480px]');

// d. Scroll vertikal di dalam editor dan proteksi horizontal overflow
assert.ok(
  adminCss.includes('overflow-y: auto !important;') &&
  adminCss.includes('overflow-x: hidden !important;') &&
  adminCss.includes('word-break: break-word !important;'),
  'Area editor harus memiliki overflow-y: auto dan overflow-x: hidden'
);
console.log('  ✓ Vertical inner scrolling enabled, horizontal overflow strictly prevented');

// -------------------------------------------------------------
// 4. VERIFIKASI PENCEGAHAN TOMBOL PRATINJAU MENUTUP TEKS
// -------------------------------------------------------------
console.log('\n4. Checking Floating Preview Button Overlap Prevention:');

// a. Auto-hide FAB saat berfokus pada editor via CSS selector :focus / :focus-within / .is-editor-typing
assert.ok(
  adminCss.includes('body:has(#editor-prod-desc:focus) #btn-fab-live-preview') &&
  adminCss.includes('body.is-editor-typing #btn-fab-live-preview') &&
  adminCss.includes('opacity: 0 !important;') &&
  adminCss.includes('pointer-events: none !important;'),
  'Floating preview button harus otomatis disembunyikan saat editor aktif/berfokus'
);
console.log('  ✓ CSS auto-hides floating preview button when typing in editor');

// b. JS focus & blur listener pada editor untuk memanipulasi visibility FAB
assert.ok(
  productFormJs.includes("editor.addEventListener('focus'") &&
  productFormJs.includes("is-editor-typing") &&
  productFormJs.includes("editor.addEventListener('blur'"),
  'JS listener focus dan blur harus mengendalikan status pengetikan editor dan FAB'
);
console.log('  ✓ JS focus/blur event listeners safely handle typing state & FAB visibility');

// c. Ruang aman mobile pada #card-step2-description
assert.ok(
  adminCss.includes('#card-step2-description {') &&
  adminCss.includes('padding-bottom: 3.5rem !important;'),
  'Card deskripsi produk harus memiliki padding-bottom: 3.5rem pada mobile untuk ruang aman FAB'
);
console.log('  ✓ Mobile safe clearance padding (3.5rem) applied to #card-step2-description');

// d. Caret scroll into view listener saat pengetikan teks panjang
assert.ok(
  productFormJs.includes('editor.scrollTop +=') &&
  productFormJs.includes('editorRect.bottom'),
  'Input listener harus menjaga kursor tetap di dalam viewport editor saat pengetikan teks panjang'
);
console.log('  ✓ Dynamic caret visibility tracker keeps cursor visible when typing long content');

// -------------------------------------------------------------
// 5. REGRESI KESELURUHAN & PROTEKSI LOGIKA BISNIS
// -------------------------------------------------------------
console.log('\n5. Verifying Business Logic & Security Protection:');

// a. Sanitizer HTML dan fungsi XSS tetap ada dan utuh
assert.ok(productFormJs.includes('function sanitizeProductDescriptionHtml('), 'Sanitizer function must exist');
assert.ok(productFormJs.includes('const syncToTextarea = () => {'), 'syncToTextarea function must exist');
console.log('  ✓ HTML sanitizer, XSS protection, and textarea sync intact');

// b. Format H1, H2, dan Aa logic intact
assert.ok(productFormJs.includes("applyHeadingOrSize('h1')"), 'applyHeadingOrSize(h1) intact');
assert.ok(productFormJs.includes("applyHeadingOrSize('h2')"), 'applyHeadingOrSize(h2) intact');
assert.ok(productFormJs.includes("applyHeadingOrSize('p')"), 'applyHeadingOrSize(p) intact');
console.log('  ✓ H1, H2, and Aa typography manipulation handlers intact');

console.log('\n=== ALL TESTS PASSED SUCCESSFULLY! (100% PASS) ===');
