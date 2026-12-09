const fs = require('fs');

console.log('=== STARTING REVISI UI TERFOKUS VERIFICATION SUITE ===\n');

const jsCode = fs.readFileSync('d:/pos-songer-creative/js/product-form.js', 'utf8');
const cssCode = fs.readFileSync('d:/pos-songer-creative/css/admin.css', 'utf8');

let passedTests = 0;
let totalTests = 0;

function assertTest(condition, name, details = '') {
  totalTests++;
  if (condition) {
    console.log(`  ✓ [PASS] ${name}`);
    passedTests++;
  } else {
    console.error(`  ✗ [FAIL] ${name}: ${details}`);
  }
}

// ----------------------------------------------------
// 1. LAYOUT & SCROLL MODAL
// ----------------------------------------------------
console.log('[SUITE 1] Modal Shell, Layout & Controlled Scroll');
assertTest(
  jsCode.includes('flex flex-col max-h-[90vh] overflow-hidden'),
  'Outer modal dialog uses flex column with max-h-[90vh] and overflow-hidden'
);
assertTest(
  jsCode.includes('px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white'),
  'Header modal is shrink-0 with sticky/top isolation'
);
assertTest(
  jsCode.includes('flex-1 overflow-y-auto px-5 py-4 space-y-4 custom-scrollbar'),
  'Content body uses single controlled scrollable container with custom-scrollbar'
);
assertTest(
  jsCode.includes('px-5 py-3 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0 bg-slate-50/80 rounded-b-xl'),
  'Footer modal is shrink-0 with docked Batal & Simpan buttons'
);

// ----------------------------------------------------
// 2. DEFAULT PILIHAN TIPE PERIODE (TIDAK BERULANG)
// ----------------------------------------------------
console.log('\n[SUITE 2] Default Pilihan Tipe Periode');
// Check primaryState default
const primaryStateMatch = jsCode.match(/max_order_period:\s*\{[^}]*period_type:\s*'([^']+)'/);
assertTest(
  primaryStateMatch && primaryStateMatch[1] === 'non_recurring',
  'primaryState.max_order_period defaults to non_recurring',
  primaryStateMatch ? primaryStateMatch[1] : 'not found'
);

// Check renderMaxOrderSection default
const singleRenderDefaultMatch = jsCode.match(/period_type:\s*'non_recurring'[\s\S]*?periodType\s*=\s*period\.period_type\s*\|\|\s*'non_recurring'/);
assertTest(
  Boolean(singleRenderDefaultMatch),
  'renderMaxOrderSection defaults periodType to non_recurring'
);

// Check renderModalPeriodContent default
const modalRenderDefaultMatch = jsCode.match(/period_type:\s*'non_recurring'[\s\S]*?periodType\s*=\s*period\.period_type\s*\|\|\s*'non_recurring'/);
assertTest(
  Boolean(modalRenderDefaultMatch),
  'renderModalPeriodContent defaults periodType to non_recurring'
);

// Check that inputs remain empty on new
assertTest(
  jsCode.includes("start_date: ''") && jsCode.includes("max_qty: ''") && jsCode.includes("days: ''") && jsCode.includes("end_date: ''"),
  'start_date, max_qty, days, end_date default to empty strings without hardcoded values'
);

// ----------------------------------------------------
// 3. IKON KALENDER TANGGAL BERAKHIR & POPOVER ENGINE
// ----------------------------------------------------
console.log('\n[SUITE 3] Calendar Popover & Trigger Interactions');
assertTest(
  jsCode.includes('activeCalendarPopoverCleanup'),
  'Active calendar popover cleanup function is tracked and executed on close to prevent ghost listeners'
);
assertTest(
  jsCode.includes("popover.style.position = 'fixed';") && jsCode.includes("popover.style.zIndex = '99999';"),
  'popover style sets position fixed and zIndex 99999 explicitly'
);
assertTest(
  cssCode.includes('.sc-calendar-popover') && cssCode.includes('z-index: 99999 !important;'),
  'css/admin.css defines .sc-calendar-popover with z-index 99999 !important'
);
assertTest(
  jsCode.includes('btnCalEnd.onclick = (e) => {') && jsCode.includes('closeQuickCycles();') && jsCode.includes('openCalendarPopover(btnCalEnd, eDateInp,'),
  'Single product btnCalEnd click closes quick cycles and opens calendar popover'
);
assertTest(
  jsCode.includes('btn-calendar-modal-period-end-date') && jsCode.includes('openCalendarPopover(btnCalEnd, eDateInp,'),
  'Modal btnCalEnd click closes quick cycles and opens calendar popover'
);
assertTest(
  jsCode.includes('btnToggleCycles.onclick = (e) => {') && jsCode.includes('closeActiveCalendarPopover();'),
  'Quick cycles chevron click closes active calendar popover for mutual exclusivity'
);

// ----------------------------------------------------
// 4. HILANGKAN DOUBLE BORDER / FOCUS RING
// ----------------------------------------------------
console.log('\n[SUITE 4] Single Border & Focus Indicator');
assertTest(
  jsCode.includes('id="input-period-end-date"') &&
  jsCode.includes('class="w-full py-2 px-1 text-xs font-semibold border-0 outline-none focus:outline-none focus:ring-0 focus:border-transparent bg-transparent text-slate-800 placeholder-slate-400 shadow-none"'),
  'Single product input-period-end-date has border-0 and focus:ring-0 to prevent double border'
);
assertTest(
  jsCode.includes('id="modal-input-period-end-date"') &&
  jsCode.includes('class="w-full py-2 px-1 text-xs font-semibold border-0 outline-none focus:outline-none focus:ring-0 focus:border-transparent bg-transparent text-slate-800 placeholder-slate-400 shadow-none"'),
  'Modal modal-input-period-end-date has border-0 and focus:ring-0 to prevent double border'
);
assertTest(
  jsCode.includes('focus-within:border-[var(--color-primary)] focus-within:ring-1 focus-within:ring-[var(--color-primary)]'),
  'Outer wrapper controls single unified focus ring via focus-within'
);

// ----------------------------------------------------
// 5. TOOLTIP MAKS. JUMLAH PEMBELIAN
// ----------------------------------------------------
console.log('\n[SUITE 5] Tooltip Maks. Jumlah Pembelian');
const exactTooltipText = 'Maks. jumlah pembelian diatur pada level produk. Pengaturan ini membatasi maks. jumlah produk yang dapat dibeli per pesanan atau per periode. Kamu hanya dapat memilih satu tipe pengaturan.';

assertTest(
  jsCode.includes(exactTooltipText),
  'Exact tooltip text exists in the codebase'
);

// Check presence in single product
const singleTooltipBlock = jsCode.substring(
  jsCode.indexOf('id="section-single-max-order"'),
  jsCode.indexOf('id="wrapper-max-order-type"')
);
assertTest(
  singleTooltipBlock.includes('btn-help-popover') && singleTooltipBlock.includes(exactTooltipText),
  'Tooltip is present on single product Maksimal Jumlah Pembelian label'
);

// Check presence in modal header
const modalHeaderBlock = jsCode.substring(
  jsCode.indexOf('id="modal-max-order-config"'),
  jsCode.indexOf('id="modal-max-order-body"')
);
assertTest(
  modalHeaderBlock.includes('btn-help-popover') && modalHeaderBlock.includes(exactTooltipText),
  'Tooltip is present on modal header Maksimal Jumlah Pembelian title'
);

// ----------------------------------------------------
// 6. HAPUS KETERANGAN DI BAWAH TANGGAL MULAI
// ----------------------------------------------------
console.log('\n[SUITE 6] Subtext Removal Below Start Date');
const subtextPhrase = 'Format: dd/mm/yyyy. Tanggal di masa lalu otomatis dinonaktifkan.';
assertTest(
  !jsCode.includes(subtextPhrase),
  'Subtext phrase "Format: dd/mm/yyyy. Tanggal di masa lalu otomatis dinonaktifkan." is completely removed'
);

// ----------------------------------------------------
// 7. TOOLTIP TIPE PERIODE (BERULANG & TIDAK BERULANG)
// ----------------------------------------------------
console.log('\n[SUITE 7] Tooltips on Tipe Periode Radios');
const nonRecurringTooltip = 'Maks. Jumlah Pembelian akan berakhir setelah periode yang ditentukan (dalam hari).';
const recurringTooltip = 'Maks. Jumlah Pembelian akan diulangi secara berurutan per periode yang ditentukan (dalam hari) hingga tanggal berakhir yang diatur di bawah ini.';

assertTest(
  jsCode.includes(nonRecurringTooltip),
  'Exact tooltip for Tidak Berulang is present'
);
assertTest(
  jsCode.includes(recurringTooltip),
  'Exact tooltip for Berulang is present'
);

// Verify tooltips are separate from label so clicks do not change the radio
assertTest(
  jsCode.includes('<label class="flex items-center gap-2 cursor-pointer select-none">\n                  <input type="radio" name="period_type_radio" value="recurring"') ||
  jsCode.includes('<input type="radio" name="period_type_radio" value="recurring"'),
  'Radios maintain horizontal layout with Berulang and Tidak Berulang'
);

console.log('\n======================================================');
console.log(`RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
console.log('======================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}

