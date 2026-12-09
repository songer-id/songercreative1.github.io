const fs = require('fs');
const assert = require('assert');

console.log('=== VERIFIKASI TUGAS: KALENDER PERIODE, TOOLTIP, DAN SIKLUS MAX ORDER ===\n');

const productFormCode = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

// -------------------------------------------------------------
// [TEST 1] Hapus 3 Tooltip & Pertahankan Tooltip Lainnya
// -------------------------------------------------------------
console.log('[TEST 1] Verifikasi Penghapusan 3 Tooltip & Keutuhan Tooltip Lain:');

// 1.1 Tooltip single max order label removed
const singleMaxOrderLabelArea = productFormCode.match(/id="section-single-max-order"[\s\S]{1,600}?wrapper-max-order-type/);
assert.ok(singleMaxOrderLabelArea, 'section-single-max-order exists');
assert.ok(!singleMaxOrderLabelArea[0].includes('btn-help-popover'), 'Tooltip on single max order label must be removed');
console.log('  ✓ Tooltip Maksimal Jumlah Pembelian (Single) berhasil dihapus');

// 1.2 Tooltips Tidak Berulang & Berulang on single product removed
const singleNonRecurringArea = productFormCode.match(/id="wrapper-single-period-non-recurring"[\s\S]{1,800}?id="single-period-note-text"/);
assert.ok(singleNonRecurringArea, 'wrapper-single-period-non-recurring exists');
assert.ok(!singleNonRecurringArea[0].includes('btn-help-popover') && !singleNonRecurringArea[0].includes('admin-help-tooltip'), 'Tooltip on single Tidak Berulang must be removed');
console.log('  ✓ Tooltip Tidak Berulang (Single) berhasil dihapus');

const singleRecurringArea = productFormCode.match(/id="wrapper-single-period-recurring"[\s\S]{1,800}?id="recurring-end-date-wrapper"/);
assert.ok(singleRecurringArea, 'wrapper-single-period-recurring exists');
assert.ok(!singleRecurringArea[0].includes('btn-help-popover') && !singleRecurringArea[0].includes('admin-help-tooltip'), 'Tooltip on single Berulang must be removed');
console.log('  ✓ Tooltip Berulang (Single) berhasil dihapus');

// 1.3 Tooltips Tidak Berulang & Berulang on modal variant removed
const modalNonRecurringArea = productFormCode.match(/id="wrapper-period-non-recurring"[\s\S]{1,800}?id="modal-period-note-text"/);
assert.ok(modalNonRecurringArea, 'wrapper-period-non-recurring exists');
assert.ok(!modalNonRecurringArea[0].includes('bi-question-circle'), 'Tooltip on modal Tidak Berulang must be removed');
console.log('  ✓ Tooltip Tidak Berulang (Modal Variant) berhasil dihapus');

const modalRecurringArea = productFormCode.match(/id="wrapper-period-recurring"[\s\S]{1,800}?id="modal-recurring-end-date-wrapper"/);
assert.ok(modalRecurringArea, 'wrapper-period-recurring exists');
assert.ok(!modalRecurringArea[0].includes('bi-question-circle'), 'Tooltip on modal Berulang must be removed');
console.log('  ✓ Tooltip Berulang (Modal Variant) berhasil dihapus');

// 1.4 Remaining tooltips intact
const retainedTooltips = [
  { name: 'Maks. Jumlah Pembelian (Variant Card)', pattern: /function renderVariantMaxOrderSection[\s\S]{1,800}?btn-help-popover[\s\S]{1,800}?admin-help-tooltip/ },
  { name: 'Berat Paket', pattern: /id="input-package-weight"[\s\S]{1,600}?btn-help-popover[\s\S]{1,600}?admin-help-tooltip/i, alt: /Berat Paket[\s\S]{1,500}?btn-help-popover[\s\S]{1,500}?admin-help-tooltip/ },
  { name: 'Ukuran Paket', pattern: /Ukuran Paket[\s\S]{1,500}?btn-help-popover[\s\S]{1,500}?admin-help-tooltip/ },
  { name: 'Sistem COD', pattern: /Sistem COD[\s\S]{1,500}?btn-help-popover[\s\S]{1,500}?admin-help-tooltip/ },
  { name: 'Dukungan Kurir', pattern: /Dukungan Kurir[\s\S]{1,500}?btn-help-popover[\s\S]{1,500}?admin-help-tooltip/ }
];

retainedTooltips.forEach(t => {
  const ok = t.pattern.test(productFormCode) || (t.alt && t.alt.test(productFormCode));
  assert.ok(ok, `Retained tooltip missing or altered: ${t.name}`);
  console.log(`  ✓ Tooltip ${t.name} tetap utuh`);
});

// -------------------------------------------------------------
// [TEST 2] Tidak Ada Tanggal Default untuk Produk Baru
// -------------------------------------------------------------
console.log('\n[TEST 2] Verifikasi Tidak Ada Tanggal Default (Produk Baru Harus Kosong):');

// Initial state
assert.ok(productFormCode.includes("max_order_period: {\n      start_date: ''"), 'initial primaryState must have empty start_date');
console.log('  ✓ State inisial primaryState.max_order_period.start_date adalah string kosong');

// Reset state
assert.ok(productFormCode.includes("max_order_period: {\n        start_date: '',\n        max_qty: 10"), 'resetFormState must set start_date to empty string');
console.log('  ✓ Reset form menetapkan start_date ke string kosong');

// Dropdown accordion selection
assert.ok(productFormCode.includes("primaryState.max_order_period = {\n              start_date: '',\n              max_qty: 10"), 'selecting per_period must not default to today');
console.log('  ✓ Pemilihan Per Periode tidak otomatis mengisi tanggal hari ini');

// Modal draft period
assert.ok(productFormCode.includes("modalDraftPeriod = primaryState.max_order_period ? JSON.parse(JSON.stringify(primaryState.max_order_period)) : {\n      start_date: '',"), 'modal draft period must default start_date to empty string');
console.log('  ✓ Modal draft period start_date default ke string kosong');

// -------------------------------------------------------------
// [TEST 3] Zero Timezone Shift Helpers & Math Siklus
// -------------------------------------------------------------
console.log('\n[TEST 3] Verifikasi Helper Tanggal & Validasi Siklus Pengulangan:');

assert.ok(productFormCode.includes('function parseLocalDate(dateStr)'), 'parseLocalDate exists');
assert.ok(productFormCode.includes('function formatLocalDate(d)'), 'formatLocalDate exists');
assert.ok(productFormCode.includes('function isValidRecurringEndDate(startDateStr, endDateStr, days)'), 'isValidRecurringEndDate exists');
assert.ok(productFormCode.includes('function getRecurringCycleCount(startDateStr, endDateStr, days)'), 'getRecurringCycleCount exists');

// Extract functions for live execution
const sandbox = {};
const fnCode = productFormCode.slice(
  productFormCode.indexOf('function parseLocalDate(dateStr) {'),
  productFormCode.indexOf('// Popover Kalender Shadcn-Style Berbasis Vanilla JS')
);
new Function('sandbox', `
  with(sandbox) {
    ${fnCode}
    sandbox.parseLocalDate = parseLocalDate;
    sandbox.formatLocalDate = formatLocalDate;
    sandbox.formatDateDisplay = formatDateDisplay;
    sandbox.addDaysToDate = addDaysToDate;
    sandbox.isValidRecurringEndDate = isValidRecurringEndDate;
    sandbox.getRecurringCycleCount = getRecurringCycleCount;
  }
`)(sandbox);

const { parseLocalDate, formatLocalDate, formatDateDisplay, addDaysToDate, isValidRecurringEndDate, getRecurringCycleCount } = sandbox;

// Timezone test
const dt = parseLocalDate('2026-11-13');
assert.strictEqual(dt.getFullYear(), 2026);
assert.strictEqual(dt.getMonth(), 10); // 0-indexed November
assert.strictEqual(dt.getDate(), 13);
assert.strictEqual(formatLocalDate(dt), '2026-11-13');
assert.strictEqual(formatDateDisplay('2026-11-13'), '13-11-2026');
console.log('  ✓ Zero Timezone Shift: parse & format lokal tepat 2026-11-13');

// Cycle calculations
// Cycle 1: 2026-11-13 s/d 2026-11-19 (7 days)
const cycle1End = addDaysToDate('2026-11-13', 6);
assert.strictEqual(cycle1End, '2026-11-19');
// Cycle 2: 2026-11-13 s/d 2026-11-26 (14 days, 2 cycles)
const cycle2End = addDaysToDate('2026-11-13', 13);
assert.strictEqual(cycle2End, '2026-11-26');
console.log('  ✓ Penambahan hari: 7 hari = 2026-11-19, 14 hari = 2026-11-26');

// Cycle validation
assert.strictEqual(isValidRecurringEndDate('2026-11-13', '2026-11-26', 7), true, '2 cycles must be valid');
assert.strictEqual(getRecurringCycleCount('2026-11-13', '2026-11-26', 7), 2);

assert.strictEqual(isValidRecurringEndDate('2026-11-13', '2026-11-19', 7), false, '1 cycle is non-recurring, invalid for recurring');
assert.strictEqual(isValidRecurringEndDate('2026-11-13', '2026-11-25', 7), false, 'non-multiple is invalid');
assert.strictEqual(isValidRecurringEndDate('2026-11-13', '2026-11-27', 7), false, 'non-multiple is invalid');

// Month rollover cycle test (30 days)
const cycleMonthEnd = addDaysToDate('2026-11-13', (2 * 30) - 1);
assert.strictEqual(isValidRecurringEndDate('2026-11-13', cycleMonthEnd, 30), true);
assert.strictEqual(getRecurringCycleCount('2026-11-13', cycleMonthEnd, 30), 2);
console.log('  ✓ Validasi siklus pengulangan akurat (menolak bukan kelipatan, menerima kelipatan >= 2)');

// -------------------------------------------------------------
// [TEST 4] Kalender Popover Shadcn-Style Vanilla JS
// -------------------------------------------------------------
console.log('\n[TEST 4] Verifikasi Komponen Kalender Popover (Shadcn-Style Vanilla JS):');

assert.ok(productFormCode.includes('function openCalendarPopover(triggerBtn, inputEl, options = {})'), 'openCalendarPopover exists');
assert.ok(productFormCode.includes('sc-calendar-popover fixed z-[99999] bg-white border border-slate-200 rounded-[6px] shadow-xl'), 'popover styling matches Shadcn UI compact 6px radius');
assert.ok(productFormCode.includes('sel-cal-month'), 'month select dropdown exists');
assert.ok(productFormCode.includes('sel-cal-year'), 'year select dropdown exists');
assert.ok(productFormCode.includes('btn-cal-prev'), 'previous month button exists');
assert.ok(productFormCode.includes('btn-cal-next'), 'next month button exists');
assert.ok(productFormCode.includes('<span>Min</span><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span>'), '7-day weekday headers exist');
assert.ok(productFormCode.includes('bg-[var(--color-primary)] text-white font-bold rounded-[6px]'), 'selected day styled with primary theme');
assert.ok(productFormCode.includes('Escape'), 'Escape key dismisses popover');
console.log('  ✓ Komponen kalender memenuhi seluruh spesifikasi visual dan interaksi Shadcn UI');

// -------------------------------------------------------------
// [TEST 5] Input dan Kontrol Kalender pada Produk Tunggal & Modal
// -------------------------------------------------------------
console.log('\n[TEST 5] Verifikasi Kontrol Input Tanggal & Kalender (Single & Modal):');

// Single
assert.ok(productFormCode.includes('id="input-period-start-date"'), 'single input-period-start-date exists');
assert.ok(productFormCode.includes('id="btn-calendar-period-start-date"'), 'single btn-calendar-period-start-date exists');
assert.ok(productFormCode.includes('id="input-period-end-date"'), 'single input-period-end-date exists');
assert.ok(productFormCode.includes('id="btn-calendar-period-end-date"'), 'single btn-calendar-period-end-date exists');
assert.ok(productFormCode.includes('id="select-period-end-date"'), 'single select-period-end-date exists');
assert.ok(productFormCode.includes('id="period-end-date-feedback"'), 'single period-end-date-feedback exists');
console.log('  ✓ Kontrol Tanggal Mulai dan Tanggal Berakhir (Single) lengkap');

// Modal
assert.ok(productFormCode.includes('id="modal-input-period-start-date"'), 'modal input-period-start-date exists');
assert.ok(productFormCode.includes('id="btn-calendar-modal-period-start-date"'), 'modal btn-calendar-modal-period-start-date exists');
assert.ok(productFormCode.includes('id="modal-input-period-end-date"'), 'modal input-period-end-date exists');
assert.ok(productFormCode.includes('id="btn-calendar-modal-period-end-date"'), 'modal btn-calendar-modal-period-end-date exists');
assert.ok(productFormCode.includes('id="modal-select-period-end-date"'), 'modal select-period-end-date exists');
assert.ok(productFormCode.includes('id="modal-period-end-date-feedback"'), 'modal period-end-date-feedback exists');
console.log('  ✓ Kontrol Tanggal Mulai dan Tanggal Berakhir (Modal Variant) lengkap');

// -------------------------------------------------------------
// [TEST 6] Sinkronisasi DOM dan Validasi Penyimpanan
// -------------------------------------------------------------
console.log('\n[TEST 6] Verifikasi Sinkronisasi State DOM & Validasi Penyimpanan:');

assert.ok(productFormCode.includes("const pEndDate = document.getElementById('input-period-end-date')?.value || document.getElementById('select-period-end-date')?.value;"), 'syncStateFromDOM synchronizes input and select end date');
assert.ok(productFormCode.includes("addError('Tanggal mulai periode maksimal pembelian wajib diisi.'"), 'saveProduct validates required start date');
assert.ok(productFormCode.includes("!isValidRecurringEndDate(period.start_date, period.end_date, period.days)"), 'saveProduct validates recurring end date cycle multiple');
assert.ok(productFormCode.includes("!isValidRecurringEndDate(sDate, endDate, days)"), 'modal save handler validates recurring end date cycle multiple');
console.log('  ✓ Validasi penyimpanan mewajibkan Tanggal Mulai dan memvalidasi kesesuaian kelipatan siklus');

console.log('\n======================================================');
console.log('SEMUA PENGUJIAN VERIFIKASI KALENDER & TOOLTIP LULUS! 🎉');
console.log('======================================================');
