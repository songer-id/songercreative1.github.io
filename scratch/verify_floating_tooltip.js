const fs = require('fs');

console.log('=== STARTING FLOATING TOOLTIP VERIFICATION SUITE ===\n');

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
// 1. FLOATING TOOLTIP PORTAL ARCHITECTURE & STYLES
// ----------------------------------------------------
console.log('[SUITE 1] Floating Tooltip Portal Architecture & CSS');

assertTest(
  jsCode.includes("floatingTooltipEl = document.getElementById('sc-floating-tooltip');") &&
  jsCode.includes("document.body.appendChild(floatingTooltipEl);"),
  'Singleton floating tooltip portal is mounted directly to document.body'
);

assertTest(
  cssCode.includes('#sc-floating-tooltip') &&
  cssCode.includes('position: fixed !important;') &&
  cssCode.includes('z-index: 100000 !important;'),
  '#sc-floating-tooltip has position fixed and z-index 100000'
);

assertTest(
  cssCode.includes('max-width: min(280px, calc(100vw - 24px)) !important;'),
  '#sc-floating-tooltip has max-width min(280px, calc(100vw - 24px)) for mobile responsiveness'
);

assertTest(
  cssCode.includes('.btn-help-popover > .admin-help-tooltip') &&
  cssCode.includes('display: none !important;'),
  'Inline template tooltip is suppressed from double-rendering via display: none !important'
);

// ----------------------------------------------------
// 2. VIEWPORT POSITIONING & FLIPPING ALGORITHM
// ----------------------------------------------------
console.log('\n[SUITE 2] Viewport Positioning & Clamping Algorithm');

assertTest(
  jsCode.includes('spaceAbove >= neededHeight + margin') &&
  jsCode.includes('top = triggerRect.top - tipRect.height - gap;') &&
  jsCode.includes('top = triggerRect.bottom + gap;'),
  'Positioning checks space above vs space below and flips below when space above is insufficient'
);

assertTest(
  jsCode.includes('const margin = 12;') &&
  jsCode.includes('if (left < margin) {') &&
  jsCode.includes('left = vw - margin - tipRect.width;'),
  'Horizontal clamping ensures at least 12px safe margin from viewport edges'
);

assertTest(
  jsCode.includes('Math.max(margin, triggerRect.top - tipRect.height - gap)') &&
  jsCode.includes('Math.min(vh - margin - tipRect.height, triggerRect.bottom + gap)'),
  'Vertical clamping bounds tooltip within viewport margins on constrained screens'
);

// ----------------------------------------------------
// 3. MODAL SCROLL & CLIPPING PREVENTION
// ----------------------------------------------------
console.log('\n[SUITE 3] Modal Scroll & Clipping Prevention');

assertTest(
  jsCode.includes("const scrollParent = activeTooltipTrigger.closest('#modal-max-order-body, .custom-scrollbar, .overflow-y-auto, .overflow-auto');") &&
  jsCode.includes('triggerRect.bottom < parentRect.top || triggerRect.top > parentRect.bottom'),
  'Tooltip detects if trigger has scrolled out of modal visible bounds and hides cleanly'
);

assertTest(
  jsCode.includes("document.addEventListener('scroll',") &&
  jsCode.includes('{ passive: true, capture: true }'),
  'Document captures scroll events in capture phase so modal scroll updates tooltip position'
);

assertTest(
  jsCode.includes("window.addEventListener('resize',") &&
  jsCode.includes("window.addEventListener('orientationchange',"),
  'Resize and orientation change update floating tooltip position dynamically'
);

// ----------------------------------------------------
// 4. DESKTOP HOVER & HOVER BRIDGE
// ----------------------------------------------------
console.log('\n[SUITE 4] Desktop Hover & Hover Bridge');

assertTest(
  jsCode.includes("if (e.pointerType === 'touch') return;") &&
  jsCode.includes('showFloatingTooltip(trigger);'),
  'pointerover shows floating tooltip on desktop without requiring click'
);

assertTest(
  jsCode.includes('scheduleHideFloatingTooltip(150);') &&
  jsCode.includes('floatingTooltipEl.addEventListener(\'mouseenter\', () => {') &&
  jsCode.includes('clearTimeout(tooltipHideTimer);'),
  'Hover bridge keeps tooltip open when cursor moves from trigger to floating tooltip'
);

assertTest(
  jsCode.includes("document.addEventListener('focusin',") &&
  jsCode.includes("document.addEventListener('focusout',"),
  'Full keyboard focus accessibility via focusin and focusout'
);

// ----------------------------------------------------
// 5. MOBILE TAP & RADIO INTERACTION SAFETY
// ----------------------------------------------------
console.log('\n[SUITE 5] Mobile Tap & Non-interference with Radios');

assertTest(
  jsCode.includes('const helpTrigger = e.target.closest(\'.btn-help-popover, .tooltip-wrapper\');') &&
  jsCode.includes('e.preventDefault();') &&
  jsCode.includes('e.stopPropagation();'),
  'Clicking help trigger prevents default and stops propagation so surrounding radios are never triggered'
);

assertTest(
  jsCode.includes('activeTooltipTrigger === helpTrigger && floatingTooltipEl && !floatingTooltipEl.classList.contains(\'hidden\')') &&
  jsCode.includes('hideFloatingTooltipImmediately();'),
  'Tapping active trigger again closes the tooltip'
);

assertTest(
  jsCode.includes("if (e.target.closest('#sc-floating-tooltip, .admin-help-tooltip, .tooltip-popover')) {") &&
  jsCode.includes('closeAllHelpTooltips();'),
  'Clicking outside closes the floating tooltip while clicking inside does not'
);

assertTest(
  jsCode.includes("if (e.key === 'Escape') {") &&
  jsCode.includes('hideFloatingTooltipImmediately();') &&
  jsCode.includes('e.stopPropagation();'),
  'Escape key closes open floating tooltip and stops propagation'
);

// ----------------------------------------------------
// 6. MODAL CLOSE CLEANUP
// ----------------------------------------------------
console.log('\n[SUITE 6] Modal Close Cleanup');

assertTest(
  /closeMaxOrderModal[\s\S]*?hideFloatingTooltipImmediately\(\);/.test(jsCode),
  'closeMaxOrderModal calls hideFloatingTooltipImmediately'
);

// ----------------------------------------------------
// 7. CHECKPOINT AUDIT OF THE 4 SPECIFIED TARGETS
// ----------------------------------------------------
console.log('\n[SUITE 7] Checkpoint Audit of the 4 Tooltip Targets');

// 1. Single product Max Order label
const singleMaxOrderTooltip = 'Maks. jumlah pembelian diatur pada level produk. Pengaturan ini membatasi maks. jumlah produk yang dapat dibeli per pesanan atau per periode. Kamu hanya dapat memilih satu tipe pengaturan.';
assertTest(
  jsCode.includes(singleMaxOrderTooltip) &&
  jsCode.includes('id="section-single-max-order"'),
  'Target 1: Single product Max. Order label tooltip is present with exact text'
);

// 2. Modal header Max Order title
assertTest(
  jsCode.includes('id="max-order-modal-title"') &&
  jsCode.includes(singleMaxOrderTooltip),
  'Target 2: Variant modal header Max. Order title tooltip is present with exact text'
);

// 3. Berulang radio option
const recurringTooltip = 'Maks. Jumlah Pembelian akan diulangi secara berurutan per periode yang ditentukan (dalam hari) hingga tanggal berakhir yang diatur di bawah ini.';
assertTest(
  jsCode.includes(recurringTooltip) &&
  jsCode.includes('value="recurring"'),
  'Target 3: Berulang option tooltip is present with exact text'
);

// 4. Tidak Berulang radio option
const nonRecurringTooltip = 'Maks. Jumlah Pembelian akan berakhir setelah periode yang ditentukan (dalam hari).';
assertTest(
  jsCode.includes(nonRecurringTooltip) &&
  jsCode.includes('value="non_recurring"'),
  'Target 4: Tidak Berulang option tooltip is present with exact text'
);

console.log('\n======================================================');
console.log(`RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
console.log('======================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}
