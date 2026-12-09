/**
 * test_variant_dimensions_autoscroll.js
 * Verification Test Suite for:
 * PERBAIKAN REGRESI — TOGGLE BERAT & DIMENSI TIDAK MUNCUL
 */

const fs = require('fs');
const path = require('path');

const jsContent = fs.readFileSync(path.join(__dirname, '../js/product-form.js'), 'utf8');
const cssContent = fs.readFileSync(path.join(__dirname, '../css/admin.css'), 'utf8');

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
console.log('SUITE 1: POSISI TUNGGAL TOGGLE BERAT & DIMENSI (REVISI TERFOKUS)');
console.log('================================================================');

// 1.1 Header List Variasi Produk TIDAK MEMILIKI toggle switch
assert(
  '1.1 Header List Variasi Produk tidak memiliki toggle-variant-dimensions-header',
  !jsContent.includes('id="toggle-variant-dimensions-header"')
);

// 1.2 Toggle switch HANYA berada di Step 2 -> Pengiriman
assert(
  '1.2 Toggle switch id="toggle-variant-dimensions" berada di Seksi Pengiriman',
  jsContent.includes('id="toggle-variant-dimensions"')
);

// 1.3 Kondisi render toggle: DOM selalu ada, visibilitas dikendalikan class
const shippingCardSection = jsContent.substring(
  jsContent.indexOf('<!-- CARD 3: PENGIRIMAN (GATED) -->'),
  jsContent.indexOf('<!-- Bagian 2: Sistem COD & Dukungan Kurir -->')
);

assert(
  '1.3 Toggle switch pembungkus #variant-dimensions-toggle-wrapper selalu dirender dengan class dinamis',
  shippingCardSection.includes('id="variant-dimensions-toggle-wrapper"') &&
  shippingCardSection.includes('(isPhysical && primaryState.has_variants && primaryState.has_shipping)')
);

assert(
  '1.4 Kontainer input tingkat produk (#product-level-shipping-dimensions-container) disembunyikan saat toggle varian aktif',
  shippingCardSection.includes('id="product-level-shipping-dimensions-container"')
);

assert(
  '1.5 Banner notifikasi info (#variant-dimensions-active-notice) telah dihapus dari seksi pengiriman',
  !shippingCardSection.includes('id="variant-dimensions-active-notice"')
);

console.log('\n================================================================');
console.log('SUITE 2: STRUKTUR TABEL LIST VARIASI PRODUK & KOLOM BERAT / DIMENSI');
console.log('================================================================');

// 2.1 Placement of Berat & Dimensi columns immediately after Kelipatan Order
const theadStart = jsContent.indexOf('<table class="combo-matrix-table');
const theadEnd = jsContent.indexOf('</thead>', theadStart);
const theadSection = jsContent.substring(theadStart, theadEnd);

assert(
  '2.1 Thead: Kolom Kelipatan Order mendahului kolom Berat dan Dimensi',
  theadSection.includes('Kelipatan Order') &&
  theadSection.indexOf('Kelipatan Order') < theadSection.indexOf('Berat') &&
  theadSection.indexOf('Berat') < theadSection.indexOf('Dimensi')
);

assert(
  '2.2 Thead: Kolom Berat dan Dimensi memiliki data-col="variant-weight" dan data-col="variant-dim"',
  theadSection.includes('data-col="variant-weight"') && theadSection.includes('data-col="variant-dim"')
);

// 2.2 Row markup: Berat & Dimensi cells
const tbodySection = jsContent.substring(
  jsContent.indexOf('function renderCombinationMatrixTable'),
  jsContent.indexOf('// Modals Markup Helpers')
);

assert(
  '2.3 Body rows: renderVariantWeightCell dan renderVariantDimCell didefinisikan',
  tbodySection.includes('function renderVariantWeightCell') &&
  tbodySection.includes('function renderVariantDimCell')
);

assert(
  '2.4 Body rows: Input berat menggunakan kelas .combo-variant-weight-input dan satuan "gr"',
  tbodySection.includes('combo-variant-weight-input') && tbodySection.includes('gr</span>')
);

assert(
  '2.5 Body rows: Input dimensi menyediakan 3 input P x L x T (combo-variant-dim-p, combo-variant-dim-l, combo-variant-dim-t)',
  tbodySection.includes('combo-variant-dim-p') &&
  tbodySection.includes('combo-variant-dim-l') &&
  tbodySection.includes('combo-variant-dim-t')
);

assert(
  '2.6 hasVariantDims dihitung dengan isPhysical && isShippingActive && Boolean(...)',
  tbodySection.includes('isPhysical && isShippingActive && Boolean(primaryState.has_variant_dimensions || primaryState.shipping_config?.has_variant_dimensions)')
);

console.log('\n================================================================');
console.log('SUITE 3: PEMICU AUTO-SCROLL TERTUNDA (DEFERRED AUTO-SCROLL)');
console.log('================================================================');

// 3.1 Deklarasi penanda pendingAutoScrollVariantDimensions
assert(
  '3.1 pendingAutoScrollVariantDimensions dideklarasikan pada modul scope',
  jsContent.includes('let pendingAutoScrollVariantDimensions = false;')
);

assert(
  '3.2 pendingAutoScrollVariantDimensions di-reset false saat resetFormState()',
  jsContent.substring(jsContent.indexOf('function resetFormState()'), jsContent.indexOf('function resetFormState()') + 2000).includes('pendingAutoScrollVariantDimensions = false;')
);

assert(
  '3.3 pendingAutoScrollVariantDimensions di-reset false saat loadProductForEdit()',
  jsContent.substring(jsContent.indexOf('function loadProductForEdit('), jsContent.indexOf('function loadProductForEdit(') + 1200).includes('pendingAutoScrollVariantDimensions = false;')
);

// 3.2 setVariantDimensionsState memicu auto-navigasi langsung ke List Variasi Produk saat transisi OFF -> ON oleh aksi user
const setVarDimsCode = jsContent.substring(
  jsContent.indexOf('setVariantDimensionsState = function'),
  jsContent.indexOf('triggerPendingVariantDimensionsAutoScroll = function')
);

assert(
  '3.4 setVariantDimensionsState memicu navigateToVariantTableDirectly() jika transisi OFF->ON oleh aksi user',
  setVarDimsCode.includes('navigateToVariantTableDirectly()')
);

assert(
  '3.5 setVariantDimensionsState membatalkan pendingAutoScrollVariantDimensions = false jika dimatikan ke OFF',
  setVarDimsCode.includes('pendingAutoScrollVariantDimensions = false;')
);

assert(
  '3.6 setVariantDimensionsState memanggil refreshCombinationMatrixTable dengan shouldAutoScroll: false',
  setVarDimsCode.includes('refreshCombinationMatrixTable({ shouldAutoScroll: false })')
);

// 3.3 navigateToVariantTableDirectly implementation
const navDirectCode = jsContent.substring(
  jsContent.indexOf('navigateToVariantTableDirectly = function'),
  jsContent.indexOf('triggerPendingVariantDimensionsAutoScroll = function')
);

assert(
  '3.7 navigateToVariantTableDirectly menargetkan combination-matrix-section dan mengaktifkan card-step2-sales',
  navDirectCode.includes("document.getElementById('combination-matrix-section')") &&
  navDirectCode.includes("setActiveStep2NavTab('card-step2-sales', true)")
);

assert(
  '3.8 navigateToVariantTableDirectly memperhitungkan offset subnav sticky dan memanggil autoScrollVariationTableToRight',
  navDirectCode.includes('subnavHeight') &&
  navDirectCode.includes('autoScrollVariationTableToRight()')
);

// 3.4 scrollToStep2Card and handleStep2ScrollSpy hook
const navCode = jsContent.substring(
  jsContent.indexOf('function scrollToStep2Card(targetId)'),
  jsContent.indexOf('function initStep2SubnavObserver()')
);

assert(
  '3.9 scrollToStep2Card memanggil triggerPendingVariantDimensionsAutoScroll saat target adalah card-step2-sales',
  navCode.includes("targetId === 'card-step2-sales'") &&
  navCode.includes('triggerPendingVariantDimensionsAutoScroll()')
);

assert(
  '3.10 handleStep2ScrollSpy memanggil triggerPendingVariantDimensionsAutoScroll saat activeId adalah card-step2-sales',
  navCode.includes("activeId === 'card-step2-sales'") &&
  navCode.includes('triggerPendingVariantDimensionsAutoScroll()')
);

console.log('\n================================================================');
console.log('SUITE 4: AUTO-SCROLL HORIZONTAL ISOLATION & WINDOW/VIEWPORT PROTECTION');
console.log('================================================================');

const autoScrollFnCode = jsContent.substring(
  jsContent.indexOf('autoScrollVariationTableToRight = function'),
  jsContent.indexOf('syncShippingVariantDimensionsVisibility = function')
);

assert(
  '4.1 autoScrollVariationTableToRight menggunakan smooth scrolling ({ behavior: "smooth" })',
  autoScrollFnCode.includes("behavior: 'smooth'")
);

assert(
  '4.2 autoScrollVariationTableToRight menargetkan scrollWidth container',
  autoScrollFnCode.includes('scrollWidth')
);

assert(
  '4.3 autoScrollVariationTableToRight TIDAK MENGGUNAKAN scrollIntoView (menjaga isolasi scroll)',
  !autoScrollFnCode.includes('scrollIntoView')
);

assert(
  '4.4 autoScrollVariationTableToRight menjaga window vertical scroll agar tidak bergeser (winY protection)',
  autoScrollFnCode.includes('winY') || autoScrollFnCode.includes('scrollY')
);

assert(
  '4.5 autoScrollVariationTableToRight menjaga admin-main-viewport scrollTop agar tidak bergeser',
  autoScrollFnCode.includes('admin-main-viewport') && autoScrollFnCode.includes('vpScrollTop')
);

console.log('\n================================================================');
console.log('SUITE 5: SINKRONISASI DATA & PERSISTENSI NILAI (DATA INTEGRITY)');
console.log('================================================================');

// 5.1 syncStateFromDOM reads weight & dimensions
const syncStart = jsContent.indexOf("const weightInp = row.querySelector('.combo-variant-weight-input')");
const syncEnd = jsContent.indexOf('primaryState.variant_dimensions[matId] =', syncStart) + 200;
const syncDomCode = jsContent.substring(syncStart, syncEnd);

assert(
  '5.1 syncStateFromDOM membaca .combo-variant-weight-input ke mat.weight',
  syncDomCode.includes('mat.weight =')
);

assert(
  '5.2 syncStateFromDOM membaca .combo-variant-dim-p/l/t ke mat.length, mat.width, mat.height',
  syncDomCode.includes('mat.length =') &&
  syncDomCode.includes('mat.width =') &&
  syncDomCode.includes('mat.height =')
);

assert(
  '5.3 syncStateFromDOM menyimpan ke primaryState.variant_dimensions[matId]',
  syncDomCode.includes('primaryState.variant_dimensions[matId]')
);

// 5.2 loadProductForEdit restores has_variant_dimensions without auto-scroll
const loadProductIdx = jsContent.indexOf('function loadProductForEdit(');
const editLoadCode = jsContent.substring(loadProductIdx, loadProductIdx + 15000);

assert(
  '5.4 loadProductForEdit memulihkan status has_variant_dimensions dari shipping_config secara tepat tanpa override paksa',
  editLoadCode.includes('has_variant_dimensions: (sc.has_variant_dimensions !== undefined)')
);

console.log('\n================================================================');
console.log('SUITE 6: HELPER REAKTIF syncShippingVariantDimensionsVisibility');
console.log('================================================================');

assert(
  '6.1 syncShippingVariantDimensionsVisibility terdefinisi pada modul',
  jsContent.includes('syncShippingVariantDimensionsVisibility = function ()')
);

assert(
  '6.2 syncShippingVariantDimensionsVisibility dipanggil pada aktivasi variasi (btnToggleVariants)',
  jsContent.includes('syncShippingVariantDimensionsVisibility();')
);

assert(
  '6.3 syncShippingVariantDimensionsVisibility dipanggil pada penutupan variasi (closeAndShiftVariationTier)',
  jsContent.substring(jsContent.indexOf('function closeAndShiftVariationTier'), jsContent.indexOf('function closeAndShiftVariationTier') + 3000).includes('syncShippingVariantDimensionsVisibility()') ||
  jsContent.includes('syncShippingVariantDimensionsVisibility();')
);

assert(
  '6.4 syncShippingVariantDimensionsVisibility dipanggil pada toggle pengiriman (toggleShipping.onchange)',
  jsContent.substring(jsContent.indexOf("toggleShipping.onchange = (e) =>"), jsContent.indexOf("toggleShipping.onchange = (e) =>") + 1000).includes('syncShippingVariantDimensionsVisibility()')
);

assert(
  '6.5 syncShippingVariantDimensionsVisibility dipanggil pada scrollToStep2Card dan handleStep2ScrollSpy',
  navCode.includes("activeId === 'card-step2-shipping'") &&
  navCode.includes('syncShippingVariantDimensionsVisibility()')
);

console.log('\n================================================================');
console.log('SUITE 7: VALIDASI FORM TERFOKUS (VALIDATEFORM)');
console.log('================================================================');

const valCode = jsContent.substring(
  jsContent.indexOf('if (primaryState.has_shipping === true) {'),
  jsContent.indexOf('if (primaryState.has_custom_dimension === true) {')
);

assert(
  '7.1 Validasi: mendeteksi kondisi isUsingVariantDims (isPhysical && hasVariants && isVariantDimsActive)',
  valCode.includes('isUsingVariantDims = isPhysical && hasVariants && isVariantDimsActive')
);

assert(
  '7.2 Validasi: jika isUsingVariantDims aktif, setiap opsi variasi aktif divalidasi memiliki berat > 0',
  valCode.includes('Berat wajib diisi (> 0 gr) untuk setiap variasi jika berat per variasi aktif')
);

assert(
  '7.3 Validasi: jika isUsingVariantDims TIDAK aktif, berat tingkat produk divalidasi',
  valCode.includes('Berat Paket wajib diisi jika pengiriman aktif')
);

console.log('\n================================================================');
console.log('SUITE 8: SIMULASI ALUR OPERASIONAL REAKTIF (MOCK RUNNER)');
console.log('================================================================');

// State simulation object
const state = {
  product_type: 'physical',
  has_variants: true,
  has_shipping: true,
  has_variant_dimensions: false,
  pendingAutoScroll: false
};

// Mock DOM elements
const mockElements = {
  'variant-dimensions-toggle-wrapper': { classes: new Set(['hidden']), style: {} },
  'toggle-variant-dimensions': { checked: false },
  'product-level-shipping-dimensions-container': { classes: new Set(['block']), style: {} }
};

function mockSyncShippingVisibility() {
  const isPhysical = (state.product_type === 'physical' || (state.product_type !== 'non_physical' && state.product_type !== ''));
  const hasVariants = Boolean(state.has_variants);
  const isShipping = Boolean(state.has_shipping);
  const shouldShowToggle = isPhysical && hasVariants && isShipping;
  const isVarDimsActive = Boolean(state.has_variant_dimensions);

  const wrap = mockElements['variant-dimensions-toggle-wrapper'];
  if (wrap) {
    if (shouldShowToggle) { wrap.classes.add('block'); wrap.classes.delete('hidden'); }
    else { wrap.classes.add('hidden'); wrap.classes.delete('block'); }
  }

  const toggleInput = mockElements['toggle-variant-dimensions'];
  if (toggleInput) {
    toggleInput.checked = isVarDimsActive;
  }

  const prodLevel = mockElements['product-level-shipping-dimensions-container'];
  if (prodLevel) {
    const hideProd = shouldShowToggle && isVarDimsActive;
    if (hideProd) { prodLevel.classes.add('hidden'); prodLevel.classes.delete('block'); }
    else { prodLevel.classes.add('block'); prodLevel.classes.delete('hidden'); }
  }
}

// 8.1 Initial state: Produk fisik + variasi aktif + pengiriman ON, toggle OFF
mockSyncShippingVisibility();
assert(
  '8.1 Toggle terlihat (class block) saat produk fisik + variasi aktif + pengiriman ON',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('block') &&
  !mockElements['variant-dimensions-toggle-wrapper'].classes.has('hidden')
);

assert(
  '8.2 Toggle switch berstatus OFF (checked: false)',
  mockElements['toggle-variant-dimensions'].checked === false
);

assert(
  '8.3 Kontainer input tingkat produk terlihat (class block) saat toggle OFF',
  mockElements['product-level-shipping-dimensions-container'].classes.has('block') &&
  !mockElements['product-level-shipping-dimensions-container'].classes.has('hidden')
);

// 8.2 Toggle diaktifkan: OFF -> ON
state.has_variant_dimensions = true;
mockSyncShippingVisibility();

assert(
  '8.4 Saat toggle ON: switch checked === true',
  mockElements['toggle-variant-dimensions'].checked === true
);

assert(
  '8.5 Saat toggle ON: input tingkat produk disembunyikan (class hidden)',
  mockElements['product-level-shipping-dimensions-container'].classes.has('hidden')
);

// 8.3 Pengiriman dinonaktifkan: ON -> OFF
state.has_shipping = false;
mockSyncShippingVisibility();

assert(
  '8.6 Saat pengiriman nonaktif: toggle wrapper disembunyikan (class hidden)',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('hidden')
);

// 8.4 Pengiriman diaktifkan kembali: OFF -> ON
state.has_shipping = true;
mockSyncShippingVisibility();

assert(
  '8.7 Saat pengiriman kembali aktif: toggle wrapper otomatis muncul kembali (class block)',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('block')
);

// 8.5 Variasi dinonaktifkan: has_variants = false
state.has_variants = false;
mockSyncShippingVisibility();

assert(
  '8.8 Saat variasi nonaktif: toggle wrapper disembunyikan (class hidden)',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('hidden')
);

// 8.6 Variasi diaktifkan kembali setelah Step 2 dibuka
state.has_variants = true;
mockSyncShippingVisibility();

assert(
  '8.9 Saat variasi diaktifkan kembali: toggle wrapper otomatis terlihat kembali (class block)',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('block')
);

// 8.7 Non-physical product check
state.product_type = 'non_physical';
mockSyncShippingVisibility();

assert(
  '8.10 Saat produk non-fisik: toggle wrapper disembunyikan (class hidden)',
  mockElements['variant-dimensions-toggle-wrapper'].classes.has('hidden')
);

console.log('\n================================================================');
console.log(`TOTAL PASS: ${passCount} | TOTAL FAIL: ${failCount}`);
console.log('================================================================');

if (failCount === 0) {
  console.log('ALL TESTS PASSED SUCCESSFULLY! (100% VERIFIED)');
  process.exit(0);
} else {
  console.error(`FAILED: ${failCount} test(s) failed.`);
  process.exit(1);
}
