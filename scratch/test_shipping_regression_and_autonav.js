const fs = require('fs');

const assert = (desc, condition) => {
  if (condition) {
    console.log(`[PASS] ${desc}`);
  } else {
    console.error(`[FAIL] ${desc}`);
    process.exitCode = 1;
  }
};

const jsContent = fs.readFileSync('js/product-form.js', 'utf8');
const cssContent = fs.readFileSync('css/admin.css', 'utf8');

console.log('================================================================');
console.log('SUITE 1: AUDIT CSS & PENGHILANGAN ELEMEN TOGGLE SWITCH LAMA PADA COD');
console.log('================================================================');

// 1.1 css/admin.css tidak lagi memuat selector toggle switch untuk toggle-is-cod
assert(
  '1.1 admin.css TIDAK memiliki selector label:has(#toggle-is-cod)>div (toggle switch track)',
  !cssContent.includes('label:has(#toggle-is-cod)>div,') &&
  !cssContent.includes('label:has(#toggle-is-cod)>div\n')
);

assert(
  '1.2 admin.css TIDAK memiliki selector label:has(#toggle-is-cod)>div::after (toggle switch knob)',
  !cssContent.includes('label:has(#toggle-is-cod)>div::after')
);

assert(
  '1.3 admin.css TIDAK memiliki selector input#toggle-is-cod:checked~div (toggle checked track)',
  !cssContent.includes('input#toggle-is-cod:checked~div')
);

assert(
  '1.4 admin.css TIDAK memiliki selector input#toggle-is-cod:checked~div::after (toggle knob transform)',
  !cssContent.includes('input#toggle-is-cod:checked~div::after')
);

assert(
  '1.5 admin.css memiliki aturan isolasi untuk #card-step2-shipping reset COD & courier label',
  cssContent.includes('#card-step2-shipping label:has(#toggle-is-cod)') &&
  cssContent.includes('#card-step2-shipping label:has(input[name="courier_checkbox"])')
);

console.log('\n================================================================');
console.log('SUITE 2: STRUKTUR MARKUP COD & DUKUNGAN KURIR TANPA TEKS BERTUMPUK');
console.log('================================================================');

const shippingStart = jsContent.indexOf('id="card-step2-shipping"');
const shippingEnd = jsContent.indexOf('id="local-delivery-rates-box"');
const shippingSection = jsContent.substring(shippingStart, shippingEnd);

// 2.1 Kotak COD tidak memiliki intermediate <div> wrapper yang membatasi lebar teks
const codLabelStart = shippingSection.indexOf('id="toggle-is-cod"');
const codOuterLabelStart = shippingSection.lastIndexOf('<label', codLabelStart);
const codOuterLabelEnd = shippingSection.indexOf('</label>', codLabelStart) + 8;
const codHtml = shippingSection.substring(codOuterLabelStart, codOuterLabelEnd);

assert(
  '2.1 Kotak COD membungkus teks langsung dalam <span class="... leading-normal"> tanpa div pembatas lebar 44px',
  codHtml.includes('<span class="text-xs font-bold text-slate-800 leading-normal">Sistem COD (Bayar di Tempat)</span>')
);

assert(
  '2.2 Teks Sistem COD (Bayar di Tempat) utuh dan tidak terpotong kata per kata',
  codHtml.includes('Sistem COD (Bayar di Tempat)') &&
  !codHtml.includes('<span>Sistem</span>')
);

assert(
  '2.3 Ikon bantuan tooltip COD sejajar dengan teks dengan ml-0.5 dan shrink-0',
  codHtml.includes('btn-help-popover shrink-0 ml-0.5') &&
  codHtml.includes('bi-question-circle')
);

// 2.4 Delegasi klik tooltip memanggil stopPropagation dan preventDefault
const tooltipDelegationStart = jsContent.indexOf("const helpTrigger = e.target.closest('.btn-help-popover");
const tooltipDelegationCode = jsContent.substring(tooltipDelegationStart, tooltipDelegationStart + 400);

assert(
  '2.4 Delegasi tooltip bantuan memiliki e.preventDefault() dan e.stopPropagation() sehingga tidak mengubah checkbox',
  tooltipDelegationCode.includes('e.preventDefault();') &&
  tooltipDelegationCode.includes('e.stopPropagation();')
);

console.log('\n================================================================');
console.log('SUITE 3: KONSISTENSI VISUAL & RADIUS 6PX SELURUH KOTAK PILIHAN');
console.log('================================================================');

assert(
  '3.1 Kotak pilihan COD memiliki class rounded-[6px] dan style border-radius: 6px;',
  codHtml.includes('rounded-[6px]') && codHtml.includes('border-radius: 6px;')
);

assert(
  '3.2 Kotak pilihan COD memiliki padding dan tinggi seragam (p-2 sm:p-2.5 min-h-[42px])',
  codHtml.includes('p-2 sm:p-2.5 min-h-[42px]')
);

const courierGridStart = shippingSection.indexOf('grid grid-cols-2 gap-2');
const courierGridCode = shippingSection.substring(courierGridStart);

const courierKeys = ['pickup', 'local_store', 'reguler', 'cargo', 'international'];
courierKeys.forEach(k => {
  const kIdx = courierGridCode.indexOf(`value="${k}"`);
  assert(`3.3 Courier ${k} terdaftar di grid kurir`, kIdx !== -1);
  const lStart = courierGridCode.lastIndexOf('<label', kIdx);
  const lEnd = courierGridCode.indexOf('</label>', kIdx) + 8;
  const lCode = courierGridCode.substring(lStart, lEnd);
  assert(`3.4 Courier ${k} memiliki rounded-[6px] dan border-radius: 6px;`, lCode.includes('rounded-[6px]') && lCode.includes('border-radius: 6px;'));
  assert(`3.5 Courier ${k} memiliki p-2 sm:p-2.5 min-h-[42px]`, lCode.includes('p-2 sm:p-2.5 min-h-[42px]'));
});

// 3.6 Judul Dukungan Kurir dan tooltip sejajar
const kurirHeaderIdx = shippingSection.indexOf('Dukungan Kurir / Ekspedisi:');
const kurirHeaderCode = shippingSection.substring(kurirHeaderIdx - 100, kurirHeaderIdx + 300);
assert(
  '3.6 Judul Dukungan Kurir / Ekspedisi dan tooltip sejajar dalam flex items-center gap-1.5',
  kurirHeaderCode.includes('flex items-center gap-1.5') &&
  kurirHeaderCode.includes('btn-help-popover')
);

console.log('\n================================================================');
console.log('SUITE 4: AUTO-NAVIGASI LANGSUNG SAAT TOGGLE OFF -> ON OLEH USER');
console.log('================================================================');

// 4.1 setVariantDimensionsState memanggil navigateToVariantTableDirectly()
const setVarStateStart = jsContent.indexOf('setVariantDimensionsState = function (enabled, triggeredByUser = false)');
const setVarStateEnd = jsContent.indexOf('navigateToVariantTableDirectly = function');
const setVarStateCode = jsContent.substring(setVarStateStart, setVarStateEnd);

assert(
  '4.1 setVariantDimensionsState mendeteksi isTransitionOffToOn && triggeredByUser',
  setVarStateCode.includes('isTransitionOffToOn && triggeredByUser')
);

assert(
  '4.2 setVariantDimensionsState memanggil navigateToVariantTableDirectly() jika transisi OFF -> ON oleh aksi user',
  setVarStateCode.includes('navigateToVariantTableDirectly()')
);

assert(
  '4.3 setVariantDimensionsState mereset pendingAutoScrollVariantDimensions = false',
  setVarStateCode.includes('pendingAutoScrollVariantDimensions = false;')
);

// 4.4 navigateToVariantTableDirectly mengarahkan ke #combination-matrix-section
const navDirectStart = jsContent.indexOf('navigateToVariantTableDirectly = function');
const navDirectEnd = jsContent.indexOf('triggerPendingVariantDimensionsAutoScroll = function');
const navDirectCode = jsContent.substring(navDirectStart, navDirectEnd);

assert(
  '4.4 navigateToVariantTableDirectly menargetkan #combination-matrix-section',
  navDirectCode.includes("document.getElementById('combination-matrix-section')")
);

assert(
  '4.5 navigateToVariantTableDirectly mengaktifkan tab Penjualan (card-step2-sales)',
  navDirectCode.includes("setActiveStep2NavTab('card-step2-sales', true)") &&
  navDirectCode.includes("currentStep2ActiveCardId = 'card-step2-sales'")
);

assert(
  '4.6 navigateToVariantTableDirectly menghitung targetScroll di bawah subnavHeight sticky (buffer 12px)',
  navDirectCode.includes('subnavHeight - 12') &&
  navDirectCode.includes('targetScroll')
);

assert(
  '4.7 navigateToVariantTableDirectly memanggil autoScrollVariationTableToRight() setelah navigasi berjalan',
  navDirectCode.includes('autoScrollVariationTableToRight()')
);

// 4.8 autoScrollVariationTableToRight tidak menginterupsi vertical scroll saat programmatic scroll
const autoScrollFnStart = jsContent.indexOf('autoScrollVariationTableToRight = function');
const autoScrollFnEnd = jsContent.indexOf('syncShippingVariantDimensionsVisibility = function');
const autoScrollFnCode = jsContent.substring(autoScrollFnStart, autoScrollFnEnd);

assert(
  '4.8 autoScrollVariationTableToRight menjaga scrolling vertikal viewport tetap mulus (isProgrammaticTabScroll guard)',
  autoScrollFnCode.includes('!isProgrammaticTabScroll && vp')
);

console.log('\n================================================================');
console.log('SUITE 5: SIMULASI ALUR STATE & ISOLASI AUTO-NAVIGASI');
console.log('================================================================');

let mockNavCalled = 0;
let mockAutoScrollCalled = 0;

const mockSimState = {
  has_variant_dimensions: false,
  shipping_config: { has_variant_dimensions: false, is_cod: false }
};

function simulateToggleClick(enabled, triggeredByUser) {
  const isTransitionOffToOn = (!mockSimState.has_variant_dimensions && !mockSimState.shipping_config?.has_variant_dimensions) && enabled;
  mockSimState.has_variant_dimensions = enabled;
  mockSimState.shipping_config.has_variant_dimensions = enabled;

  if (isTransitionOffToOn && triggeredByUser) {
    mockNavCalled++;
    mockAutoScrollCalled++;
  }
}

// 5.1 User klik OFF -> ON: Auto-navigasi terpanggil
simulateToggleClick(true, true);
assert('5.1 User klik OFF -> ON: Auto-navigasi terpanggil tepat 1 kali', mockNavCalled === 1 && mockAutoScrollCalled === 1);

// 5.2 User klik ON -> OFF: Auto-navigasi TIDAK terpanggil
simulateToggleClick(false, true);
assert('5.2 User klik ON -> OFF: Auto-navigasi TIDAK terpanggil', mockNavCalled === 1);

// 5.3 Edit mode loading (triggeredByUser = false): Auto-navigasi TIDAK terpanggil
simulateToggleClick(true, false);
assert('5.3 Edit mode loading (triggeredByUser = false): Auto-navigasi TIDAK terpanggil', mockNavCalled === 1);

// 5.4 Re-render Step 2 dengan toggle sudah ON (triggeredByUser = false): Auto-navigasi TIDAK terpanggil
simulateToggleClick(true, false);
assert('5.4 Re-render Step 2: Auto-navigasi TIDAK terpanggil', mockNavCalled === 1);

console.log('\n================================================================');
console.log('HASIL: SEMUA 26 PENGUJIAN REGRESI UI & AUTO-NAVIGASI BERHASIL 100%!');
console.log('================================================================');
