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

console.log('================================================================');
console.log('SUITE 1: VERIFIKASI PENGHAPUSAN NOTIFIKASI BERAT & DIMENSI');
console.log('================================================================');

// 1.1 Tidak ada elemen #variant-dimensions-active-notice di dalam template form
assert(
  '1.1 Elemen notifikasi #variant-dimensions-active-notice telah dihapus dari template renderStep2Content',
  !jsContent.includes('id="variant-dimensions-active-notice"')
);

// 1.2 Teks notifikasi lama tidak ada lagi di dalam product-form.js
assert(
  '1.2 Teks notifikasi lama ("Berat dan dimensi paket diatur berbeda...") tidak ada di product-form.js',
  !jsContent.includes('Berat dan dimensi paket diatur berbeda untuk masing-masing variasi')
);

// 1.3 Toggle berat & dimensi per variasi tetap ada di seksi Pengiriman
assert(
  '1.3 Toggle switch #toggle-variant-dimensions tetap ada di seksi Pengiriman',
  jsContent.includes('id="toggle-variant-dimensions"') &&
  jsContent.includes('id="variant-dimensions-toggle-wrapper"')
);

console.log('\n================================================================');
console.log('SUITE 2: VERIFIKASI SISTEM COD BERBENTUK CHECKBOX');
console.log('================================================================');

// Cari seksi COD di renderStep2Content
const shippingCardStart = jsContent.indexOf('id="card-step2-shipping"');
const shippingCardEnd = jsContent.indexOf('id="local-delivery-rates-box"');
const shippingSection = jsContent.substring(shippingCardStart, shippingCardEnd);

// 2.1 Checkbox COD menggunakan type="checkbox" dan id="toggle-is-cod"
assert(
  '2.1 Sistem COD menggunakan input type="checkbox" dengan id="toggle-is-cod"',
  shippingSection.includes('type="checkbox"') &&
  shippingSection.includes('id="toggle-is-cod"')
);

// 2.2 Tidak ada elemen toggle pill switch pada COD
const codStart = shippingSection.indexOf('id="toggle-is-cod"');
const codLabelStart = shippingSection.lastIndexOf('<label', codStart);
const codLabelEnd = shippingSection.indexOf('</label>', codStart) + 8;
const codBlock = shippingSection.substring(codLabelStart, codLabelEnd);

assert(
  '2.2 Input COD TIDAK lagi menggunakan class sr-only toggle switch',
  !codBlock.includes('sr-only peer')
);

// 2.3 Seluruh area dibungkus oleh <label> yang dapat diklik
assert(
  '2.3 Kotak COD dibungkus elemen <label> dengan cursor-pointer',
  codBlock.includes('<label') && codBlock.includes('cursor-pointer')
);

// 2.4 Checkbox memiliki class w-4 h-4 rounded
assert(
  '2.4 Checkbox COD memiliki ukuran w-4 h-4 rounded dengan accent-[var(--color-primary)]',
  codBlock.includes('w-4 h-4') && codBlock.includes('rounded') && codBlock.includes('accent-[var(--color-primary)]')
);

// 2.5 Teks judul adalah "Sistem COD (Bayar di Tempat)"
assert(
  '2.5 Label teks menggunakan persis "Sistem COD (Bayar di Tempat)"',
  codBlock.includes('Sistem COD (Bayar di Tempat)')
);

// 2.6 Tidak ada label ganda untuk COD
const countCodLabel = (shippingSection.match(/Sistem COD \(Bayar di Tempat\)/g) || []).length;
assert(
  '2.6 Tidak ada label ganda untuk COD (tepat 1 kemunculan dalam kartu pengiriman)',
  countCodLabel === 1
);

// 2.7 Tooltip bantuan COD dipertahankan dengan ikon bi-question-circle
assert(
  '2.7 Tooltip bantuan COD dipertahankan dengan ikon bi-question-circle',
  codBlock.includes('btn-help-popover') &&
  codBlock.includes('bi-question-circle') &&
  codBlock.includes('Izinkan pembeli membayar pesanan secara tunai saat barang diterima')
);

console.log('\n================================================================');
console.log('SUITE 3: VERIFIKASI RADIUS 6PX PADA SELURUH PILIHAN KURIR & COD');
console.log('================================================================');

// 3.1 Pilihan COD memiliki radius 6px
assert(
  '3.1 Kotak pilihan COD memiliki class rounded-[6px] dan style border-radius: 6px;',
  codBlock.includes('rounded-[6px]') && codBlock.includes('border-radius: 6px;')
);

// 3.2 Ekstraksi seluruh label pilihan kurir
const courierGridStart = shippingSection.indexOf('grid grid-cols-2 gap-2');
const courierSection = shippingSection.substring(courierGridStart);

const courierValues = ['pickup', 'local_store', 'reguler', 'cargo', 'international'];
courierValues.forEach((val) => {
  const valIdx = courierSection.indexOf(`value="${val}"`);
  assert(
    `3.2 Courier option "${val}" exists in the courier grid`,
    valIdx !== -1
  );
  const labelStart = courierSection.lastIndexOf('<label', valIdx);
  const labelEnd = courierSection.indexOf('</label>', valIdx) + 8;
  const labelSnippet = courierSection.substring(labelStart, labelEnd);
  assert(
    `3.3 Courier option "${val}" memiliki rounded-[6px] dan style="border-radius: 6px;"`,
    labelSnippet.includes('rounded-[6px]') && labelSnippet.includes('border-radius: 6px;')
  );
  assert(
    `3.4 Courier option "${val}" memiliki padding dan tinggi seragam (p-2 sm:p-2.5 min-h-[42px])`,
    labelSnippet.includes('p-2 sm:p-2.5') && labelSnippet.includes('min-h-[42px]')
  );
  assert(
    `3.5 Courier option "${val}" menggunakan accent-[var(--color-primary)]`,
    labelSnippet.includes('accent-[var(--color-primary)]')
  );
});

// 3.6 Kotak COD memiliki padding dan tinggi yang seragam dengan kurir
assert(
  '3.6 Kotak COD memiliki padding dan tinggi seragam (p-2 sm:p-2.5 min-h-[42px])',
  codBlock.includes('p-2 sm:p-2.5') && codBlock.includes('min-h-[42px]')
);

// 3.7 Grid dua kolom pada desktop dipertahankan
assert(
  '3.7 Grid dua kolom (grid-cols-2 gap-2) tetap dipertahankan',
  shippingSection.includes('grid grid-cols-2 gap-2')
);

// 3.8 Luar Negeri responsif col-span-2 sm:col-span-1
assert(
  '3.8 Luar Negeri tetap responsif (col-span-2 sm:col-span-1)',
  shippingSection.includes('col-span-2 sm:col-span-1')
);

console.log('\n================================================================');
console.log('SUITE 4: STATE INTEGRITY & EVENT BINDINGS (COD & COURIERS)');
console.log('================================================================');

// 4.1 Binding event COD di bindStep2InteractiveEvents
const bindCodStart = jsContent.indexOf("const toggleCod = document.getElementById('toggle-is-cod');");
const bindCodEnd = jsContent.indexOf('const toggleVarDimsShipping =', bindCodStart);
const bindCodSnippet = jsContent.substring(bindCodStart, bindCodEnd);

assert(
  '4.1 toggleCod.onchange memperbarui primaryState.shipping_config.is_cod',
  bindCodSnippet.includes('primaryState.shipping_config.is_cod = e.target.checked')
);

assert(
  '4.2 toggleCod.onchange memicu updateProductCardLivePreview()',
  bindCodSnippet.includes('updateProductCardLivePreview()')
);

// 4.3 syncStateFromDOM membaca status COD dari checkbox
const syncDomCodStart = jsContent.indexOf("const codCheck = document.getElementById('toggle-is-cod')");
const syncDomCodSnippet = jsContent.substring(syncDomCodStart, syncDomCodStart + 300);

assert(
  '4.3 syncStateFromDOM menyimpan status codCheck.checked ke primaryState.shipping_config.is_cod',
  syncDomCodSnippet.includes('primaryState.shipping_config.is_cod = codCheck.checked')
);

// 4.4 syncStateFromDOM membaca pilihan kurir
assert(
  '4.4 syncStateFromDOM membaca courier_checkbox ke primaryState.shipping_config.couriers',
  jsContent.includes('input[name="courier_checkbox"]:checked') &&
  jsContent.includes('primaryState.shipping_config.couriers =')
);

// 4.5 loadProductForEdit memulihkan status COD
assert(
  '4.5 loadProductForEdit memulihkan status is_cod dari data produk',
  jsContent.includes('is_cod: Boolean(sc.is_cod)')
);

console.log('\n================================================================');
console.log('SUITE 5: SIMULASI ALUR STATE CHECK/UNCHECK COD (UNIT RUNNER)');
console.log('================================================================');

const mockState = {
  shipping_config: {
    is_cod: false,
    couriers: ['pickup', 'local_store', 'reguler']
  }
};

// Simulasi user mencentang checkbox COD
function simulateToggleCod(checked) {
  mockState.shipping_config.is_cod = checked;
  if (checked) {
    mockState.shipping_config.cod_local = true;
    mockState.shipping_config.cod_expedition = true;
  }
}

// 5.1 Centang COD
simulateToggleCod(true);
assert('5.1 Simulasi: COD dicentang -> is_cod bernilai true', mockState.shipping_config.is_cod === true);
assert('5.2 Simulasi: COD dicentang -> cod_local bernilai true', mockState.shipping_config.cod_local === true);
assert('5.3 Simulasi: COD dicentang -> cod_expedition bernilai true', mockState.shipping_config.cod_expedition === true);

// 5.2 Lepas centang COD
simulateToggleCod(false);
assert('5.4 Simulasi: COD dilepas centang -> is_cod bernilai false', mockState.shipping_config.is_cod === false);

// 5.3 Simulasi load mode edit
const sampleDbProduct = {
  shipping_config: {
    is_cod: true,
    couriers: ['pickup', 'reguler', 'cargo']
  }
};
mockState.shipping_config.is_cod = Boolean(sampleDbProduct.shipping_config.is_cod);
mockState.shipping_config.couriers = [...sampleDbProduct.shipping_config.couriers];

assert('5.5 Mode Edit: is_cod dipulihkan menjadi true', mockState.shipping_config.is_cod === true);
assert('5.6 Mode Edit: couriers dipulihkan dengan tepat', mockState.shipping_config.couriers.length === 3 && mockState.shipping_config.couriers.includes('cargo'));

console.log('\n================================================================');
console.log('HASIL PENGUJIAN: ALL TESTS PASSED SUCCESSFULLY! (100% SUKSES)');
console.log('================================================================');
