const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST DESKTOP BOTTOM SPACING ADJUSTMENT ===\n');

const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'admin.css'), 'utf8');

// 1. Check Desktop Rules
console.log('1. Checking Desktop Rules (min-width: 640px):');
assert.ok(
  !css.includes('padding-bottom: 2.5rem !important;'),
  'FAIL: Old padding-bottom: 2.5rem !important; must be removed'
);
console.log('  ✓ Old padding-bottom: 2.5rem !important on #step2-cards-container removed');

assert.ok(
  css.includes('@media (min-width: 640px)') &&
  css.includes('#step2-cards-container {\r\n    padding-bottom: 0.75rem !important;\r\n  }') ||
  css.includes('#step2-cards-container {\n    padding-bottom: 0.75rem !important;\n  }'),
  'FAIL: #step2-cards-container must have padding-bottom: 0.75rem !important in @media (min-width: 640px)'
);
console.log('  ✓ #step2-cards-container has padding-bottom: 0.75rem !important (12px) on desktop');

assert.ok(
  css.includes('#product-form-wrapper[data-step="2"]') &&
  css.includes('padding-bottom: 0 !important;'),
  'FAIL: #product-form-wrapper[data-step="2"] must have padding-bottom: 0 !important'
);
console.log('  ✓ #product-form-wrapper[data-step="2"] resets padding-bottom to 0 on desktop');

assert.ok(
  css.includes('#admin-main-viewport:has(#view-product-form:not(.hidden)) {\r\n  padding-top: 0 !important;\r\n  padding-bottom: 0 !important;') ||
  css.includes('#admin-main-viewport:has(#view-product-form:not(.hidden)) {\n  padding-top: 0 !important;\n  padding-bottom: 0 !important;'),
  'FAIL: #admin-main-viewport must reset padding-bottom to 0 when product form is open'
);
console.log('  ✓ #admin-main-viewport resets padding-bottom to 0 when product form is active');

// 2. Verify Mobile Protection
console.log('\n2. Verifying Mobile Protection (Mobile Unaltered):');
assert.ok(
  css.includes('@media (max-width: 639px)') &&
  css.includes('padding-bottom: 1rem !important;'),
  'FAIL: Mobile step2-cards-container must retain padding-bottom: 1rem !important'
);
console.log('  ✓ Mobile #step2-cards-container retains padding-bottom: 1rem !important (16px)');

assert.ok(
  css.includes('#step2-footer-actions {\r\n    padding-top: 0.625rem !important;\r\n    padding-bottom: 0.625rem !important;\r\n    padding-left: 0.75rem !important;\r\n    padding-right: 0.75rem !important;\r\n  }') ||
  css.includes('#step2-footer-actions {\n    padding-top: 0.625rem !important;\n    padding-bottom: 0.625rem !important;\n    padding-left: 0.75rem !important;\n    padding-right: 0.75rem !important;\n  }'),
  'FAIL: Mobile footer actions padding must be preserved'
);
console.log('  ✓ Mobile #step2-footer-actions retains compact padding (10px top/bottom, 12px left/right)');

assert.ok(
  css.includes('#input-affiliate-min-order,\r\n  .step2-section-card #input-affiliate-min-order {\r\n    padding-left: 2.375rem !important;') ||
  css.includes('#input-affiliate-min-order,\n  .step2-section-card #input-affiliate-min-order {\n    padding-left: 2.375rem !important;'),
  'FAIL: Mobile affiliate prefix padding must be preserved'
);
console.log('  ✓ Mobile affiliate min-order prefix padding (2.375rem / 38px) preserved');

// 3. Spacing Harmony Check on Desktop
console.log('\n3. Spacing Rhythm Harmony on Desktop:');
const gapMatch = css.match(/#step2-cards-container\s*\{[\s\S]*?gap:\s*0\.75rem\s*!important/);
const ptMatch = css.match(/#step2-cards-container\s*\{[\s\S]*?padding-top:\s*0\.75rem\s*!important/);
const pbMatch = css.match(/#step2-cards-container\s*\{[\s\S]*?padding-bottom:\s*0\.75rem\s*!important/);

assert.ok(gapMatch, 'gap must be 0.75rem');
assert.ok(ptMatch, 'padding-top must be 0.75rem');
assert.ok(pbMatch, 'padding-bottom must be 0.75rem in desktop media query');
console.log('  ✓ Subnav-to-Card1 (padding-top): 0.75rem (12px)');
console.log('  ✓ Card-to-Card & Card-to-Footer (gap): 0.75rem (12px)');
console.log('  ✓ Footer-to-Bottom (padding-bottom): 0.75rem (12px)');
console.log('  ✓ 100% Consistent Spacing Rhythm throughout Desktop Step 2!');

console.log('\n=== ALL DESKTOP SPACING TESTS PASSED! ===');
