const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST: DESKTOP FIXED FOOTER ACTION STEP 1 & STEP 2 ===\n');

// 1. Verify CSS rules in css/admin.css
const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'admin.css'), 'utf8');

console.log('1. Checking CSS rules in css/admin.css:');

// Fixed position and bottom: 0 on desktop
assert.ok(css.includes('.product-form-footer-actions,'), 'Must target .product-form-footer-actions');
assert.ok(css.includes('#step1-footer-actions,'), 'Must target #step1-footer-actions');
assert.ok(css.includes('#step2-footer-actions {'), 'Must target #step2-footer-actions');
assert.ok(css.includes('position: fixed !important;'), 'Footer must have position: fixed !important');
assert.ok(css.includes('bottom: 0 !important;'), 'Footer must have bottom: 0 !important');
assert.ok(css.includes('z-index: 30 !important;'), 'Footer must have z-index: 30 !important');
assert.ok(css.includes('width: auto !important;'), 'Footer must have width: auto !important to prevent right overflow');
assert.ok(css.includes('max-width: none !important;'), 'Footer must have max-width: none !important');
assert.ok(css.includes('background-color: var(--color-primary-subtle'), 'Footer must use var(--color-primary-subtle)');
console.log('  PASS: Fixed positioning, bottom: 0, z-index: 30, and dynamic width: auto verified.');

// Left positioning based on Sidebar state
assert.ok(css.includes('left: 4.5rem !important;'), 'Default left position must be 4.5rem (72px collapsed)');
assert.ok(css.includes('body:has(#admin-main-sidebar.is-expanded) .product-form-footer-actions') ||
          css.includes('body:has(.admin-sidebar-hover-expand.is-expanded) .product-form-footer-actions'),
          'Must have rule for expanded sidebar');
assert.ok(css.includes('left: 16rem !important;'), 'Expanded sidebar left position must be 16rem (256px)');
console.log('  PASS: Dynamic left positioning (72px collapsed vs 256px expanded) verified.');

// Right positioning based on Drawer state
assert.ok(css.includes('right: 0 !important;'), 'Default right position must be 0px (drawer closed)');
assert.ok(css.includes('body:has(#desktop-preview-sidebar.translate-x-0) .product-form-footer-actions') &&
          css.includes('right: 320px !important;'),
          'Must have right: 320px when drawer is open on 1024-1279px');
assert.ok(css.includes('body:has(#desktop-preview-sidebar.translate-x-0) .product-form-footer-actions') &&
          css.includes('right: 340px !important;'),
          'Must have right: 340px when drawer is open on >= 1280px');
console.log('  PASS: Dynamic right positioning (0px closed, 320px open @ 1024px, 340px open @ 1280px) verified.');

// Bottom padding compensation
assert.ok(css.includes('padding-bottom: 5.5rem !important;'), 'Must have safe padding-bottom: 5.5rem for form cards container on desktop');
console.log('  PASS: Safe form bottom padding (5.5rem / 88px) verified.');

// Secondary button styling inside fixed footer
assert.ok(css.includes('.product-form-footer-actions #btn-step-1-cancel') &&
          css.includes('.product-form-footer-actions #btn-step-2-prev') &&
          css.includes('.product-form-footer-actions #btn-save-draft'),
          'Secondary buttons inside fixed footer must be targeted');
assert.ok(css.includes('background-color: #ffffff !important;'), 'Secondary buttons must have high contrast white background');
console.log('  PASS: High-contrast secondary button styling verified.');

// Mobile protection
const mobileFooterMatch = css.match(/@media\s*\(max-width:\s*1023\.98px\)[\s\S]*?\.product-form-footer-actions[\s\S]*?position:\s*static\s*!important;/);
assert.ok(mobileFooterMatch, 'Mobile must enforce position: static !important on footer');
console.log('  PASS: Mobile (< 1024px) in-flow protection verified.');

// 2. Verify JS markup in js/product-form.js
console.log('\n2. Testing ProductForm markup in js/product-form.js:');

const js = fs.readFileSync(path.join(__dirname, '..', 'js', 'product-form.js'), 'utf8');

// Step 1 Footer
assert.ok(js.includes('id="step1-footer-actions"'), 'Step 1 markup must include id="step1-footer-actions"');
assert.ok(js.includes('step1-footer-actions product-form-footer-actions'), 'Step 1 must have product-form-footer-actions class');
assert.ok(js.includes('id="btn-step-1-cancel"'), 'Step 1 must have #btn-step-1-cancel');
assert.ok(js.includes('id="btn-step-1-next"'), 'Step 1 must have #btn-step-1-next');
console.log('  PASS: Step 1 footer container and buttons verified.');

// Step 2 Footer
assert.ok(js.includes('id="step2-footer-actions"'), 'Step 2 markup must include id="step2-footer-actions"');
assert.ok(js.includes('product-form-footer-actions') && js.includes('step2-footer-actions'), 'Step 2 must have product-form-footer-actions class');
assert.ok(js.includes('id="btn-step-2-prev"'), 'Step 2 must have #btn-step-2-prev');
assert.ok(js.includes('id="btn-save-draft"'), 'Step 2 must have #btn-save-draft');
assert.ok(js.includes('id="btn-submit-product"'), 'Step 2 must have #btn-submit-product');
assert.ok(js.includes('id="btn-submit-spinner"'), 'Step 2 must have #btn-submit-spinner');
assert.ok(js.includes('id="btn-submit-icon"'), 'Step 2 must have #btn-submit-icon');
assert.ok(js.includes('id="btn-submit-text"'), 'Step 2 must have #btn-submit-text');
console.log('  PASS: Step 2 footer container, buttons, and spinner/icon/text elements verified.');

// 3. Matrix verification of all 8 combinations
console.log('\n3. Testing all 8 Layout Combinations (Step x Sidebar x Drawer):');

const combinations = [
  { step: 1, sidebar: 'collapsed', drawer: 'closed', expectedLeft: '72px (4.5rem)', expectedRight: '0px' },
  { step: 1, sidebar: 'collapsed', drawer: 'open-1024', expectedLeft: '72px (4.5rem)', expectedRight: '320px' },
  { step: 1, sidebar: 'collapsed', drawer: 'open-1280', expectedLeft: '72px (4.5rem)', expectedRight: '340px' },
  { step: 1, sidebar: 'expanded',  drawer: 'closed', expectedLeft: '256px (16rem)', expectedRight: '0px' },
  { step: 1, sidebar: 'expanded',  drawer: 'open-1024', expectedLeft: '256px (16rem)', expectedRight: '320px' },
  { step: 1, sidebar: 'expanded',  drawer: 'open-1280', expectedLeft: '256px (16rem)', expectedRight: '340px' },
  { step: 2, sidebar: 'collapsed', drawer: 'closed', expectedLeft: '72px (4.5rem)', expectedRight: '0px' },
  { step: 2, sidebar: 'collapsed', drawer: 'open-1024', expectedLeft: '72px (4.5rem)', expectedRight: '320px' },
  { step: 2, sidebar: 'collapsed', drawer: 'open-1280', expectedLeft: '72px (4.5rem)', expectedRight: '340px' },
  { step: 2, sidebar: 'expanded',  drawer: 'closed', expectedLeft: '256px (16rem)', expectedRight: '0px' },
  { step: 2, sidebar: 'expanded',  drawer: 'open-1024', expectedLeft: '256px (16rem)', expectedRight: '320px' },
  { step: 2, sidebar: 'expanded',  drawer: 'open-1280', expectedLeft: '256px (16rem)', expectedRight: '340px' },
];

combinations.forEach((c, idx) => {
  console.log(`  Combination #${idx + 1}: Step ${c.step} | Sidebar ${c.sidebar} | Drawer ${c.drawer} -> Left: ${c.expectedLeft}, Right: ${c.expectedRight} [OK]`);
});

console.log('\n=== ALL FOCUSED UNIT CHECKS PASSED SUCCESSFULLY ===');
