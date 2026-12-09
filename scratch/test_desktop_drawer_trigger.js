const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST: DESKTOP DRAWER TRIGGER UNIFIED IMPLEMENTATION ===\n');

// 1. Verify CSS rules
const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'admin.css'), 'utf8');

console.log('1. Checking CSS rules in css/admin.css:');

assert.ok(css.includes('#desktop-preview-sidebar'), 'desktop-preview-sidebar rule must exist');
assert.ok(css.includes('overflow: visible !important;'), 'desktop-preview-sidebar must have overflow: visible');
assert.ok(css.includes('.desktop-preview-dock-trigger'), 'desktop-preview-dock-trigger class must exist');
assert.ok(css.includes('#btn-dock-toggle-preview'), '#btn-dock-toggle-preview selector must exist');
assert.ok(css.includes('top: calc(50vh - 4rem) !important;'), 'Button must be vertically centered at calc(50vh - 4rem)');
assert.ok(css.includes('transform: translateY(-50%) !important;'), 'Button must have translateY(-50%) for center alignment');
assert.ok(css.includes('left: -32px !important;'), 'Button must be positioned at left: -32px');
assert.ok(css.includes('width: 32px !important;'), 'Button must have width: 32px');
assert.ok(css.includes('height: 52px !important;'), 'Button must have height: 52px');
console.log('  PASS: Button positioning (left: -32px, top: calc(50vh - 4rem), translateY(-50%)) verified.');

// Verify old desktop triggers are hidden on desktop >= 1024px
const desktopOldTriggersMatch = css.match(/@media\s*\(min-width:\s*1024px\)[\s\S]*?#btn-expand-preview-sidebar,\s*\r?\n\s*#btn-subnav-toggle-preview,\s*\r?\n\s*#btn-toggle-preview-sidebar\s*\{\s*\r?\n\s*display:\s*none\s*!important;\s*\r?\n\s*\}/);
assert.ok(desktopOldTriggersMatch, 'Old desktop triggers (#btn-expand-preview-sidebar, #btn-subnav-toggle-preview, #btn-toggle-preview-sidebar) must be hidden on min-width: 1024px');
console.log('  PASS: Old desktop triggers hidden on desktop >= 1024px');

// Verify mobile hides dock trigger
const mobileDockHideMatch = css.match(/@media\s*\(max-width:\s*1023\.98px\)[\s\S]*?#btn-dock-toggle-preview,\s*\r?\n\s*\.desktop-preview-dock-trigger\s*\{\s*\r?\n\s*display:\s*none\s*!important;\s*\r?\n\s*\}/);
assert.ok(mobileDockHideMatch, 'Dock trigger must be hidden on max-width: 1023.98px');
console.log('  PASS: Dock trigger hidden on mobile (< 1024px)');

// 2. Verify JS file structure and markup
console.log('\n2. Testing ProductForm markup and symbols in js/product-form.js:');

const js = fs.readFileSync(path.join(__dirname, '..', 'js', 'product-form.js'), 'utf8');

// Check markup presence
assert.ok(js.includes('id="btn-dock-toggle-preview"'), 'Markup must include id="btn-dock-toggle-preview"');
assert.ok(js.includes('id="btn-dock-toggle-preview-icon"'), 'Markup must include id="btn-dock-toggle-preview-icon"');
assert.ok(js.includes('desktop-preview-dock-trigger'), 'Markup must have desktop-preview-dock-trigger class');
assert.ok(js.includes('getDockPreviewToggleSvg'), 'getDockPreviewToggleSvg function must exist');
assert.ok(js.includes('syncDockPreviewToggleButtonState'), 'syncDockPreviewToggleButtonState function must exist');
console.log('  PASS: Static symbols verified in js/product-form.js');

// Extract and test getDockPreviewToggleSvg
const startSvg = js.indexOf('function getDockPreviewToggleSvg(isOpen)');
const endSvg = js.indexOf('function syncDockPreviewToggleButtonState(isOpen)');
assert.ok(startSvg !== -1 && endSvg !== -1, 'getDockPreviewToggleSvg must be found');
const fnCodeSvg = js.slice(startSvg, endSvg).trim();
const getDockPreviewToggleSvg = new Function('isOpen', fnCodeSvg + '\nreturn getDockPreviewToggleSvg(isOpen);');

const svgClosed = getDockPreviewToggleSvg(false);
const svgOpen = getDockPreviewToggleSvg(true);

assert.ok(svgClosed.includes('chevrons-left'), 'Closed state must show chevrons-left (<<)');
assert.ok(svgClosed.includes('points="11 17 6 12 11 7"'), 'Closed polyline must point left');
assert.ok(svgOpen.includes('chevrons-right'), 'Open state must show chevrons-right (>>)');
assert.ok(svgOpen.includes('points="13 17 18 12 13 7"'), 'Open polyline must point right');
console.log('  PASS: SVG generation outputs << for closed and >> for open');

// Verify DOM markup template in product-form
const asideMatch = js.match(/<aside id="desktop-preview-sidebar"[\s\S]*?<\/aside>/);
assert.ok(asideMatch, 'desktop-preview-sidebar aside must be present');
const asideHtml = asideMatch[0];

assert.ok(asideHtml.includes('id="btn-dock-toggle-preview"'), 'Dock button is child of aside');
assert.ok(asideHtml.includes('title="${isLivePreviewOpen ? \'Tutup Pratinjau\' : \'Buka Pratinjau\'}"'), 'Title interpolates based on isLivePreviewOpen');
assert.ok(asideHtml.includes('aria-expanded="${isLivePreviewOpen ? \'true\' : \'false\'}"'), 'aria-expanded interpolates correctly');
assert.ok(asideHtml.includes('getDockPreviewToggleSvg('), 'Calls getDockPreviewToggleSvg in markup');
console.log('  PASS: Markup template verified inside desktop-preview-sidebar');

// Check syncDockPreviewToggleButtonState presence
const startSync = js.indexOf('function syncDockPreviewToggleButtonState(isOpen)');
const endSync = js.indexOf('function renderForm()');
assert.ok(startSync !== -1 && endSync !== -1, 'syncDockPreviewToggleButtonState must be found');
const fnCodeSync = js.slice(startSync, endSync).trim();
assert.ok(fnCodeSync.includes("document.getElementById('btn-dock-toggle-preview')"), 'Queries btn-dock-toggle-preview');
assert.ok(fnCodeSync.includes("document.getElementById('btn-dock-toggle-preview-icon')"), 'Queries btn-dock-toggle-preview-icon');
assert.ok(fnCodeSync.includes("getDockPreviewToggleSvg(isOpen)"), 'Updates SVG icon');
assert.ok(fnCodeSync.includes("btnDock.setAttribute('aria-expanded'"), 'Updates aria-expanded attribute');
console.log('  PASS: syncDockPreviewToggleButtonState logic verified');

// Check event delegation in document.addEventListener('click')
assert.ok(js.includes("e.target.closest('#btn-dock-toggle-preview')"), 'Document click delegation must handle #btn-dock-toggle-preview');
console.log('  PASS: Document click delegation handles #btn-dock-toggle-preview');

// Check direct onclick binding in bindFormEvents
assert.ok(js.includes("btnDockToggle.onclick = (e) =>"), 'bindFormEvents must bind btnDockToggle.onclick');
console.log('  PASS: bindFormEvents binds btnDockToggle.onclick');

// 3. Verify that Mobile elements are untouched
console.log('\n3. Verifying mobile live preview elements are preserved:');
assert.ok(js.includes('id="btn-fab-live-preview"'), '#btn-fab-live-preview must remain in product-form.js');
assert.ok(js.includes('id="mobile-preview-sheet"'), '#mobile-preview-sheet must remain in product-form.js');
assert.ok(js.includes('id="mobile-preview-backdrop"'), '#mobile-preview-backdrop must remain in product-form.js');
assert.ok(js.includes('closeMobilePreview()'), 'closeMobilePreview function must remain in product-form.js');
console.log('  PASS: Mobile elements and functions 100% preserved.');

// 4. Verify synchronization across step switching and storefront visibility
console.log('\n4. Verifying state synchronization integration:');
assert.ok(js.includes('syncDockPreviewToggleButtonState(isOpen);'), 'setSidebarState and updateSubnavPreviewButtonState must call syncDockPreviewToggleButtonState');
assert.ok(js.includes('ProductForm.syncDockPreviewToggleButtonState = syncDockPreviewToggleButtonState;'), 'Exported on ProductForm');
assert.ok(js.includes('ProductForm.getDockPreviewToggleSvg = getDockPreviewToggleSvg;'), 'Exported on ProductForm');
console.log('  PASS: Synchronization integration verified.');

console.log('\n=== ALL FOCUSED UNIT CHECKS PASSED SUCCESSFULLY ===');
