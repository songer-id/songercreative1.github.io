const fs = require('fs');
const assert = require('assert');

console.log('=== VERIFIKASI TUGAS 3/3: MODAL MAKSIMAL JUMLAH PEMBELIAN PRODUK BERVARIASI ===\n');

// 1. Static Analysis in js/product-form.js
console.log('--- TEST 1: Analisis Statis Markup & Struktur Kode ---');
const fileContent = fs.readFileSync('js/product-form.js', 'utf8');

// Check modal markup inclusion in renderForm
assert(
  fileContent.includes('${renderMaxOrderModalMarkup()}'),
  'renderMaxOrderModalMarkup() harus di-include dalam renderForm()'
);
console.log('✔ Modal markup terintegrasi di renderForm().');

// Check section-variant-max-order inclusion in renderStep2Content
assert(
  fileContent.includes('id="section-variant-max-order"'),
  '#section-variant-max-order harus ada di renderStep2Content()'
);
assert(
  fileContent.includes('${renderVariantMaxOrderSection()}'),
  'renderVariantMaxOrderSection() harus dipanggil di renderStep2Content()'
);
console.log('✔ #section-variant-max-order terintegrasi di renderStep2Content().');

// Check syncStateFromDOM protection
assert(
  fileContent.includes('if (normalMaxInp && !primaryState.has_variants)'),
  'syncStateFromDOM harus memproteksi primaryState.has_variants agar input single tidak menimpa pengaturan varian'
);
console.log('✔ syncStateFromDOM terproteksi dari penimpaan input inline saat variasi aktif.');

// Check event binding
assert(
  fileContent.includes('bindVariantMaxOrderEvents()'),
  'bindVariantMaxOrderEvents() harus dipanggil di bindStep2InteractiveEvents()'
);
console.log('✔ bindVariantMaxOrderEvents() terdaftar di bindStep2InteractiveEvents().');

// 2. Functional Unit Tests
console.log('\n--- TEST 2: Pengujian Fungsional Helper & Modal Max Order ---');

// Extract the functions from fileContent
const startMarker = '// MAKSIMAL JUMLAH PEMBELIAN: PRODUK BERVARIASI & MODAL PENGATURAN';
const endMarker = '// =====================================================================\r\n  // RINGKASAN KETERSEDIAAN OPSI VARIASI PADA MATRIKS KOMBINASI';
const endMarkerLF = '// =====================================================================\n  // RINGKASAN KETERSEDIAAN OPSI VARIASI PADA MATRIKS KOMBINASI';

let startIndex = fileContent.indexOf(startMarker);
let endIndex = fileContent.indexOf(endMarker);
if (endIndex === -1) endIndex = fileContent.indexOf(endMarkerLF);

assert(startIndex !== -1, 'startMarker harus ditemukan');
assert(endIndex !== -1, 'endMarker harus ditemukan');

const extractedCode = fileContent.slice(startIndex, endIndex);

const harnessCode = `
let primaryState = {
  has_variants: true,
  pricing_model: 'normal',
  max_order: null,
  max_order_type: 'unlimited',
  max_order_qty: null,
  is_unlimited_max_order: true,
  max_order_period: null
};

let materialsState = [
  { id: 'v1', name: 'Ukuran S', max_order: null, is_unlimited_max_order: true },
  { id: 'v2', name: 'Ukuran M', max_order: null, is_unlimited_max_order: true },
  { id: 'v3', name: 'Ukuran L', max_order: null, is_unlimited_max_order: true }
];

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getTodayDateString() {
  return '2026-11-13';
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return \`\${parseInt(parts[2])} \${months[parseInt(parts[1]) - 1]} \${parts[0]}\`;
}

function addDaysToDate(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function updateProductCardLivePreview() {}

${extractedCode}

module.exports = {
  getPrimaryState: () => primaryState,
  setPrimaryState: (s) => { Object.assign(primaryState, s); },
  getMaterialsState: () => materialsState,
  setMaterialsState: (m) => { materialsState = m; },
  getMaxOrderSummaryText,
  renderVariantMaxOrderSection,
  renderMaxOrderModalMarkup,
  renderModalScopeContent,
  renderModalPeriodContent,
  showModalMaxOrderError,
  hideModalMaxOrderError,
  openMaxOrderModal,
  closeMaxOrderModal,
  saveMaxOrderModal,
  getModalDraftMode: () => modalDraftMode,
  setModalDraftMode: (m) => { modalDraftMode = m; },
  getModalDraftScope: () => modalDraftScope,
  setModalDraftScope: (s) => { modalDraftScope = s; },
  getModalDraftQty: () => modalDraftQty,
  setModalDraftQty: (q) => { modalDraftQty = q; },
  getModalDraftPeriod: () => modalDraftPeriod,
  setModalDraftPeriod: (p) => { modalDraftPeriod = p; },
  getMaxOrderModalBackup: () => maxOrderModalBackup
};
`;

const tempHarnessPath = 'scratch/temp_max_order_harness.js';
fs.writeFileSync(tempHarnessPath, harnessCode);
const mod = require('./temp_max_order_harness.js');

// Test 2.1: Default summary text for unlimited
console.log('Test 2.1: Ringkasan mode Tanpa Batas');
mod.setPrimaryState({ max_order: null, max_order_type: 'unlimited', max_order_qty: null });
assert.strictEqual(mod.getMaxOrderSummaryText(), 'Tanpa Batas');
console.log('   ✓ Ringkasan:', mod.getMaxOrderSummaryText());

// Test 2.2: Summary text for Per Pesanan Umum
console.log('Test 2.2: Ringkasan mode Per Pesanan (Umum)');
mod.setPrimaryState({ max_order: 10, max_order_type: 'per_order', max_order_qty: 10 });
assert.strictEqual(mod.getMaxOrderSummaryText(), 'Per Pesanan: Maks. 10 pcs');
console.log('   ✓ Ringkasan:', mod.getMaxOrderSummaryText());

// Test 2.3: Summary text for Per Pesanan Spesifik
console.log('Test 2.3: Ringkasan mode Per Pesanan (Spesifik per Varian)');
mod.setPrimaryState({ max_order: null, max_order_type: 'per_order', max_order_qty: null });
mod.setMaterialsState([
  { id: 'v1', name: 'Ukuran S', max_order: 5, is_unlimited_max_order: false },
  { id: 'v2', name: 'Ukuran M', max_order: null, is_unlimited_max_order: true }
]);
assert.strictEqual(mod.getMaxOrderSummaryText(), 'Per Pesanan: Spesifik per Varian');
console.log('   ✓ Ringkasan:', mod.getMaxOrderSummaryText());

// Test 2.4: Summary text for Per Periode Non-Recurring
console.log('Test 2.4: Ringkasan mode Per Periode (Tidak Berulang)');
mod.setPrimaryState({
  max_order: 10,
  max_order_type: 'per_period',
  max_order_qty: 10,
  max_order_period: {
    start_date: '2026-11-13',
    max_qty: 10,
    days: 7,
    period_type: 'non_recurring',
    end_date: ''
  }
});
mod.setMaterialsState([
  { id: 'v1', name: 'Ukuran S', max_order: null, is_unlimited_max_order: true },
  { id: 'v2', name: 'Ukuran M', max_order: null, is_unlimited_max_order: true }
]);
assert.strictEqual(mod.getMaxOrderSummaryText(), 'Per Periode: Maks. 10 produk / 7 hari (Tidak Berulang)');
console.log('   ✓ Ringkasan:', mod.getMaxOrderSummaryText());

// Test 2.5: Summary text for Per Periode Recurring
console.log('Test 2.5: Ringkasan mode Per Periode (Berulang)');
mod.setPrimaryState({
  max_order: 20,
  max_order_type: 'per_period',
  max_order_qty: 20,
  max_order_period: {
    start_date: '2026-11-13',
    max_qty: 20,
    days: 30,
    period_type: 'recurring',
    end_date: '2026-12-13'
  }
});
assert.strictEqual(mod.getMaxOrderSummaryText(), 'Per Periode: Maks. 20 produk / 30 hari (Berulang)');
console.log('   ✓ Ringkasan:', mod.getMaxOrderSummaryText());

// Test 2.6: Main Section Markup Render
console.log('\n--- TEST 3: Markup Render Bagian Utama & Modal ---');
const variantSectionHtml = mod.renderVariantMaxOrderSection();
assert(variantSectionHtml.includes('id="btn-open-max-order-modal"'), 'Harus menyertakan tombol #btn-open-max-order-modal');
assert(variantSectionHtml.includes('id="max-order-summary-text"'), 'Harus menyertakan #max-order-summary-text');
assert(variantSectionHtml.includes('Maks. Jumlah Pembelian'), 'Harus menyertakan label Maks. Jumlah Pembelian');
console.log('✔ renderVariantMaxOrderSection() menghasilkan markup lengkap.');

const modalHtml = mod.renderMaxOrderModalMarkup();
assert(modalHtml.includes('id="modal-max-order-config"'), 'Harus ada id modal-max-order-config');
assert(modalHtml.includes('value="unlimited"'), 'Harus ada radio option unlimited');
assert(modalHtml.includes('value="per_order"'), 'Harus ada radio option per_order');
assert(modalHtml.includes('value="per_period"'), 'Harus ada radio option per_period');
assert(modalHtml.includes('id="btn-cancel-max-order-modal"'), 'Harus ada tombol Batal');
assert(modalHtml.includes('id="btn-save-max-order-modal"'), 'Harus ada tombol Simpan');
assert(modalHtml.includes('id="btn-x-max-order-modal"'), 'Harus ada tombol X');
console.log('✔ renderMaxOrderModalMarkup() menghasilkan markup modal lengkap.');

// Test 2.7: Scope Render
console.log('\n--- TEST 4: Render Konten Scope & Periode Modal ---');
mod.setModalDraftScope('umum');
mod.setModalDraftQty(12);
const scopeUmumHtml = mod.renderModalScopeContent();
assert(scopeUmumHtml.includes('id="modal-input-max-order-qty"'), 'Harus ada input modal-input-max-order-qty');
assert(scopeUmumHtml.includes('value="12"'), 'Harus menampilkan draft value 12');
console.log('✔ Scope Umum modal me-render input kuantitas tunggal dengan nilai draft.');

mod.setModalDraftScope('spesifik');
const scopeSpesifikHtml = mod.renderModalScopeContent();
assert(scopeSpesifikHtml.includes('modal-variant-max-order-input'), 'Harus ada tabel input per-varian');
assert(scopeSpesifikHtml.includes('Ukuran S'), 'Harus menampilkan nama varian Ukuran S');
assert(scopeSpesifikHtml.includes('Ukuran M'), 'Harus menampilkan nama varian Ukuran M');
console.log('✔ Scope Spesifik modal me-render tabel input per masing-masing opsi varian.');

mod.setModalDraftPeriod({
  start_date: '2026-11-13',
  max_qty: 8,
  days: 14,
  period_type: 'non_recurring',
  end_date: ''
});
const periodHtml = mod.renderModalPeriodContent();
assert(periodHtml.includes('id="modal-input-period-start-date"'), 'Harus ada input tanggal mulai');
assert(periodHtml.includes('id="modal-input-period-max-qty"'), 'Harus ada input maks qty');
assert(periodHtml.includes('id="modal-input-period-days"'), 'Harus ada input durasi hari');
assert(periodHtml.includes('value="non_recurring"'), 'Harus ada pilihan radio non_recurring');
assert(periodHtml.includes('value="recurring"'), 'Harus ada pilihan radio recurring');
assert(periodHtml.includes('Catatan:'), 'Harus ada blok catatan kalkulasi dinamis');
console.log('✔ Mode Per Periode modal me-render seluruh input periode dan catatan kalkulasi.');

// Test 2.8: Snapshot Backup & Revert (Cancel / Escape / X)
console.log('\n--- TEST 5: Mekanisme Backup & Revert (Batal / X / Escape) ---');
// Setup global document mock for modal testing
global.document = {
  getElementById: (id) => {
    return {
      id,
      classList: {
        classes: new Set(['hidden']),
        add: function (c) { this.classes.add(c); },
        remove: function (c) { this.classes.delete(c); },
        contains: function (c) { return this.classes.has(c); }
      },
      innerHTML: '',
      value: '',
      dataset: {}
    };
  },
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => { },
  removeEventListener: () => { }
};

// Start state
mod.setPrimaryState({
  has_variants: true,
  max_order: 10,
  max_order_type: 'per_order',
  max_order_qty: 10,
  is_unlimited_max_order: false,
  max_order_period: null
});
mod.setMaterialsState([
  { id: 'v1', name: 'Ukuran S', max_order: null, is_unlimited_max_order: true },
  { id: 'v2', name: 'Ukuran M', max_order: null, is_unlimited_max_order: true }
]);

// Buka modal (membuat snapshot)
mod.openMaxOrderModal();
const backup = mod.getMaxOrderModalBackup();
assert(backup, 'Backup snapshot harus terbuat');
assert.strictEqual(backup.max_order_qty, 10, 'Backup harus menyimpan max_order_qty 10');

// Simulasi perubahan draft yang belum disimpan
mod.setPrimaryState({
  max_order_qty: 999,
  max_order: 999
});
mod.getMaterialsState()[0].max_order = 50;

// Batalkan modal (shouldRevert = true)
mod.closeMaxOrderModal(true);

const restoredState = mod.getPrimaryState();
assert.strictEqual(restoredState.max_order_qty, 10, 'max_order_qty harus kembali ke 10 setelah batal');
assert.strictEqual(mod.getMaterialsState()[0].max_order, null, 'Variant max_order harus kembali ke null setelah batal');
console.log('✔ Batal berhasil memulihkan state dari snapshot tanpa menyimpan draft kotor.');

// Cleanup temporary file
try { fs.unlinkSync(tempHarnessPath); } catch (e) { }

console.log('\n=============================================================');
console.log('HASIL: SELURUH PENGUJIAN VERIFIKASI TUGAS 3/3 LULUS (100% PASS)');
console.log('=============================================================');
