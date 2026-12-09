const fs = require('fs');

const filePath = 'js/product-form.js';
let content = fs.readFileSync(filePath, 'utf8');

const regexReturn = /(isSimulateDiscountActive,\s*\r?\n\s*toggleSimulateDiscount,\s*\r?\n\s*syncSimulateDiscountUI)(\s*\r?\n\s*\};)/;
if (!regexReturn.test(content)) {
  console.error('regexReturn failed to match');
  process.exit(1);
}

content = content.replace(regexReturn, `$1,\n    focusAndHighlightValidationTarget,\n    canActivateTestMode,\n    showPreviewTestModeAlert,\n    hidePreviewTestModeAlert$2`);

const targetWindow = `window.syncSimulateDiscountUI = ProductForm.syncSimulateDiscountUI;`;
const replacementWindow = `window.syncSimulateDiscountUI = ProductForm.syncSimulateDiscountUI;\nwindow.focusAndHighlightValidationTarget = ProductForm.focusAndHighlightValidationTarget;\nwindow.canActivateTestMode = ProductForm.canActivateTestMode;\nwindow.showPreviewTestModeAlert = ProductForm.showPreviewTestModeAlert;\nwindow.hidePreviewTestModeAlert = ProductForm.hidePreviewTestModeAlert;`;

if (!content.includes(targetWindow)) {
  console.error('targetWindow failed to match');
  process.exit(1);
}

content = content.replace(targetWindow, replacementWindow);
fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully patched ProductForm exports in js/product-form.js');
