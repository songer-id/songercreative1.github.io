const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST FINAL POLISH: FOOTER SPACING, FLAT BUTTONS, & LINE REMOVAL ===\n');

const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'admin.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '..', 'js', 'product-form.js'), 'utf8');

// 1. Check Step 1 and Step 2 Desktop Spacing
console.log('1. Checking Step 1 and Step 2 Desktop Spacing (min-width: 640px):');
assert.ok(
  css.includes('#step-pane-1,\r\n  #step2-cards-container {\r\n    padding-bottom: 0.75rem !important;\r\n  }') ||
  css.includes('#step-pane-1,\n  #step2-cards-container {\n    padding-bottom: 0.75rem !important;\n  }'),
  'FAIL: #step-pane-1 and #step2-cards-container must both have padding-bottom: 0.75rem !important on desktop'
);
console.log('  ✓ #step-pane-1 and #step2-cards-container both have padding-bottom: 0.75rem !important (12px)');

assert.ok(
  css.includes('@media (min-width: 640px)') &&
  (css.includes('#product-form-wrapper {\r\n    padding-bottom: 0 !important;\r\n  }') ||
   css.includes('#product-form-wrapper {\n    padding-bottom: 0 !important;\n  }')),
  'FAIL: #product-form-wrapper must have padding-bottom: 0 !important on desktop'
);
console.log('  ✓ #product-form-wrapper has padding-bottom: 0 !important on desktop (neutralizes sm:pb-12 48px)');

// 2. Check Action Buttons Flat Styling (No Shadow)
console.log('\n2. Checking Flat Action Buttons (No Shadow):');
assert.ok(
  js.includes('id="btn-step-1-next" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none'),
  'FAIL: #btn-step-1-next must have shadow-none'
);
assert.ok(!js.includes('id="btn-step-1-next" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-md'), 'Old shadow-md must be removed');
console.log('  ✓ Step 1 #btn-step-1-next has shadow-none (shadow-md removed)');

assert.ok(
  js.includes('id="btn-save-draft" class="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-none'),
  'FAIL: #btn-save-draft must have shadow-none'
);
assert.ok(!js.includes('id="btn-save-draft" class="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs'), 'Old shadow-xs must be removed');
console.log('  ✓ Step 2 #btn-save-draft has shadow-none (shadow-xs removed)');

assert.ok(
  js.includes('id="btn-submit-product" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-none'),
  'FAIL: #btn-submit-product must have shadow-none'
);
assert.ok(!js.includes('id="btn-submit-product" class="btn-primary-brand px-6 py-2.5 rounded-md text-xs font-bold text-white shadow-lg'), 'Old shadow-lg must be removed');
console.log('  ✓ Step 2 #btn-submit-product has shadow-none (shadow-lg removed)');

assert.ok(
  css.includes('#btn-step-1-cancel,') &&
  css.includes('#btn-step-1-next,') &&
  css.includes('#btn-step-2-prev,') &&
  css.includes('#btn-save-draft,') &&
  css.includes('#btn-submit-product,') &&
  css.includes('box-shadow: none !important;') &&
  css.includes('filter: none !important;'),
  'FAIL: CSS must enforce box-shadow: none !important on all 5 action buttons across normal, hover, active'
);
console.log('  ✓ CSS explicitly enforces box-shadow: none !important and filter: none !important on all 5 action buttons across normal/hover/active');

// 3. Check Removal of Two Redundant Lines in Step 1
console.log('\n3. Checking Removal of Two Redundant Lines in Step 1:');
// Section 3: Model Kartu Produk
const modelSectionMatch = js.match(/id="section-step1-input3-cardmodel"[\s\S]*?id="card-model-selector-group"/);
assert.ok(modelSectionMatch, 'section-step1-input3-cardmodel must exist');
assert.ok(
  !modelSectionMatch[0].includes('border-b border-slate-100'),
  'FAIL: border-b border-slate-100 directly under Model Kartu Produk label must be removed'
);
assert.ok(
  modelSectionMatch[0].includes('<hr class="border-slate-100" />'),
  'FAIL: <hr class="border-slate-100" /> section separator before Model Kartu Produk must be preserved'
);
console.log('  ✓ Redundant border-b under "Model Kartu Produk *" removed, section divider <hr> preserved');

// Section 4: Foto Produk
const photoSectionMatch = js.match(/id="section-step1-input4-photo"[\s\S]*?id="gallery-slots-container"/);
assert.ok(photoSectionMatch, 'section-step1-input4-photo must exist');
assert.ok(
  !photoSectionMatch[0].includes('border-b border-slate-100'),
  'FAIL: border-b border-slate-100 directly under Foto Produk label must be removed'
);
assert.ok(
  photoSectionMatch[0].includes('<hr class="border-slate-100" />'),
  'FAIL: <hr class="border-slate-100" /> section separator before Foto Produk must be preserved'
);
console.log('  ✓ Redundant border-b under "Foto Produk *" removed, section divider <hr> preserved');

// Section 5: Nama Produk
assert.ok(
  js.includes('id="section-step1-input5-name"') && js.includes('<hr class="border-slate-100 mb-2" />'),
  'FAIL: <hr class="border-slate-100 mb-2" /> before Nama Produk must be preserved'
);
console.log('  ✓ Section divider <hr> before "Nama Produk *" preserved');

// 4. Verify Mobile Protection
console.log('\n4. Verifying Mobile Protection (Mobile Unaltered):');
assert.ok(
  css.includes('@media (max-width: 639px)') &&
  css.includes('padding-bottom: 1rem !important;'),
  'FAIL: Mobile padding-bottom: 1rem !important must be preserved'
);
console.log('  ✓ Mobile padding-bottom: 1rem !important preserved');

assert.ok(
  css.includes('@media (max-width: 640px)') &&
  css.includes('#wizard-form-col {\r\n    padding-left: 0 !important;\r\n    padding-right: 0 !important;\r\n    padding-top: 0 !important;\r\n    padding-bottom: 0 !important;') ||
  css.includes('@media (max-width: 640px)') &&
  css.includes('#wizard-form-col {\n    padding-left: 0 !important;\n    padding-right: 0 !important;\n    padding-top: 0 !important;\n    padding-bottom: 0 !important;'),
  'FAIL: Mobile wizard-form-col padding-bottom: 0 !important preserved'
);
console.log('  ✓ Mobile wizard-form-col padding-bottom: 0 !important preserved');

console.log('\n=== ALL FINAL POLISH TESTS PASSED SUCCESSFULLY! ===');
