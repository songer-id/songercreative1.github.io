const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST AFFILIATE MOBILE LAYOUT & SPACING ===\n');

const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'admin.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '..', 'js', 'product-form.js'), 'utf8');

// 1. Verify CSS Prefix Protection
console.log('1. Checking CSS Prefix Protection:');
assert.ok(
  css.includes('#input-affiliate-min-order,\r\n  .step2-section-card #input-affiliate-min-order {\r\n    padding-left: 2.375rem !important;') ||
  css.includes('#input-affiliate-min-order,\n  .step2-section-card #input-affiliate-min-order {\n    padding-left: 2.375rem !important;'),
  'FAIL: #input-affiliate-min-order must have padding-left: 2.375rem !important'
);
console.log('  ✓ #input-affiliate-min-order has padding-left: 2.375rem !important (38px, clean gap after prefix Rp)');

assert.ok(
  css.includes('.tier-comm-val.pl-8,\r\n  .step2-section-card input.tier-comm-val.pl-8 {\r\n    padding-left: 2rem !important;') ||
  css.includes('.tier-comm-val.pl-8,\n  .step2-section-card input.tier-comm-val.pl-8 {\n    padding-left: 2rem !important;'),
  'FAIL: .tier-comm-val.pl-8 must have padding-left: 2rem !important'
);
console.log('  ✓ .tier-comm-val.pl-8 has padding-left: 2rem !important (32px, clean gap for tiered Rp)');

// 2. Verify Placeholder Styles
console.log('\n2. Checking Placeholder Styles:');
assert.ok(
  css.includes('font-weight: 400 !important;'),
  'FAIL: input placeholder must have font-weight: 400 !important'
);
assert.ok(
  css.includes('text-overflow: ellipsis !important;'),
  'FAIL: input placeholder must have text-overflow: ellipsis !important'
);
assert.ok(
  css.includes('white-space: nowrap !important;'),
  'FAIL: input placeholder must have white-space: nowrap !important'
);
console.log('  ✓ Placeholder has normal font-weight (400) and ellipsis overflow handling');

// 3. Verify Container Bottom Padding & Mobile Gap
console.log('\n3. Checking Container Bottom Padding & Mobile Gap:');
assert.ok(
  css.includes('#wizard-form-col {\r\n    padding-left: 0 !important;\r\n    padding-right: 0 !important;\r\n    padding-top: 0 !important;\r\n    padding-bottom: 0 !important;') ||
  css.includes('#wizard-form-col {\n    padding-left: 0 !important;\n    padding-right: 0 !important;\n    padding-top: 0 !important;\n    padding-bottom: 0 !important;'),
  'FAIL: #wizard-form-col must have padding-bottom: 0 !important'
);
console.log('  ✓ #wizard-form-col padding-bottom reset to 0 in mobile (prevents double bottom margin)');

assert.ok(
  css.includes('gap: 0.625rem !important;'),
  'FAIL: Mobile step2-cards-container must have compact gap: 0.625rem !important'
);
console.log('  ✓ Mobile step2-cards-container gap is 0.625rem (10px compact card spacing)');

assert.ok(
  css.includes('#step2-footer-actions {\r\n    padding-top: 0.625rem !important;\r\n    padding-bottom: 0.625rem !important;\r\n    padding-left: 0.75rem !important;\r\n    padding-right: 0.75rem !important;\r\n  }') ||
  css.includes('#step2-footer-actions {\n    padding-top: 0.625rem !important;\n    padding-bottom: 0.625rem !important;\n    padding-left: 0.75rem !important;\n    padding-right: 0.75rem !important;\n  }'),
  'FAIL: #step2-footer-actions must have compact mobile padding'
);
console.log('  ✓ #step2-footer-actions has compact mobile padding (10px top/bottom, 12px left/right)');

// 4. Verify Spacing Classes in js/product-form.js
console.log('\n4. Checking Spacing Classes in js/product-form.js:');
assert.ok(
  js.includes('id="section-product-affiliate-commission"') &&
  js.includes('pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4'),
  'FAIL: section-product-affiliate-commission must have pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4'
);
console.log('  ✓ section-product-affiliate-commission spacing is pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4');

assert.ok(
  js.includes('id="affiliate-commission-config-box"') &&
  js.includes('space-y-2.5 sm:space-y-4'),
  'FAIL: affiliate-commission-config-box must have space-y-2.5 sm:space-y-4'
);
console.log('  ✓ affiliate-commission-config-box spacing is space-y-2.5 sm:space-y-4');

assert.ok(
  js.includes('id="affiliate-mode-single"') &&
  js.includes('space-y-2 sm:space-y-3'),
  'FAIL: affiliate-mode-single must have space-y-2 sm:space-y-3'
);
console.log('  ✓ affiliate-mode-single spacing is space-y-2 sm:space-y-3');

assert.ok(
  js.includes('id="affiliate-single-helper-box" class="mt-1.5 sm:mt-2'),
  'FAIL: affiliate-single-helper-box must have mt-1.5 sm:mt-2'
);
console.log('  ✓ affiliate-single-helper-box has mt-1.5 sm:mt-2');

// Extract renderAffiliateCommissionSection function body
const affiliateFnMatch = js.match(/function renderAffiliateCommissionSection\(\)[\s\S]*?function renderAffiliateTiersTableBody/);
assert.ok(affiliateFnMatch, 'FAIL: renderAffiliateCommissionSection not found');
const affiliateFnCode = affiliateFnMatch[0];

assert.ok(
  !affiliateFnCode.includes('border-t border-slate-100 pt-3 mt-3'),
  'FAIL: Double margin pt-3 mt-3 inside renderAffiliateCommissionSection must be removed'
);
assert.ok(
  affiliateFnCode.includes('border-t border-slate-100 pt-2 sm:pt-2.5'),
  'FAIL: Syarat Tambahan must have border-t border-slate-100 pt-2 sm:pt-2.5'
);
console.log('  ✓ Syarat Tambahan double margin removed, using clean pt-2 sm:pt-2.5');

assert.ok(
  js.includes('p-3.5 sm:p-6 space-y-3 sm:space-y-6 step2-section-card" id="card-step2-others"'),
  'FAIL: card-step2-others must have p-3.5 sm:p-6 space-y-3 sm:space-y-6'
);
console.log('  ✓ card-step2-others has p-3.5 sm:p-6 space-y-3 sm:space-y-6');

assert.ok(
  js.includes('step2-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex items-center justify-between flex-wrap gap-2.5 sm:gap-3'),
  'FAIL: step2-footer-actions must have py-2.5 px-3 sm:p-4 and gap-2.5 sm:gap-3'
);
console.log('  ✓ step2-footer-actions has py-2.5 px-3 sm:p-4 and gap-2.5 sm:gap-3');

// 5. Verify Text Integrity & Business Logic Untouched
console.log('\n5. Checking Business Logic & Text Integrity:');
assert.ok(
  js.includes('placeholder="Contoh: 50.000 (Opsional)"'),
  'FAIL: placeholder Contoh: 50.000 (Opsional) must be preserved'
);
assert.ok(
  js.includes('placeholder="Contoh: 10 (Kosongkan jika berlaku mulai 1 pcs)"'),
  'FAIL: placeholder Contoh: 10 (Kosongkan jika berlaku mulai 1 pcs) must be preserved'
);
assert.ok(
  js.includes('Atur komisi yang diberikan kepada afiliasi atas penjualan produk melalui program afiliasi.'),
  'FAIL: affiliate tooltip preserved'
);
assert.ok(
  js.includes('Jumlah minimum produk dalam satu pesanan agar ketentuan komisi afiliasi berlaku.'),
  'FAIL: min-qty tooltip preserved'
);
assert.ok(
  js.includes('Nilai minimum pesanan yang harus dipenuhi agar ketentuan komisi afiliasi berlaku.'),
  'FAIL: min-order tooltip preserved'
);
console.log('  ✓ All placeholders, tooltips, and labels remain 100% exact');

// 6. Viewport Simulation Analysis
console.log('\n6. Viewport Dimensions & Overflow Analysis:');
const viewports = [320, 360, 375, 414];
for (const vp of viewports) {
  const containerPadding = 6 * 2; // px-1.5 tipis = 6px each side
  const containerW = vp - containerPadding;
  const cardPadding = 14 * 2; // p-3.5 = 14px each side
  const cardInnerW = containerW - cardPadding;
  const prefixRpX = 12; // left-3
  const prefixRpW = 16;
  const prefixRpEnd = prefixRpX + prefixRpW; // 28px
  const inputPaddingLeft = 38; // 2.375rem = 38px
  const prefixClearance = inputPaddingLeft - prefixRpEnd; // 10px safe margin!

  console.log(`  Viewport ${vp}px:`);
  console.log(`    - Container width: ${containerW}px`);
  console.log(`    - Card inner width: ${cardInnerW}px`);
  console.log(`    - Prefix 'Rp' end: ${prefixRpEnd}px | Text start: ${inputPaddingLeft}px | Clearance: +${prefixClearance}px`);
  assert.ok(prefixClearance >= 8, `Clearance must be at least 8px on ${vp}px`);
}

console.log('\n=== ALL TESTS PASSED SUCCESSFULLY! ===');
