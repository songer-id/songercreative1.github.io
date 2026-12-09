const fs = require('fs');

const filePath = 'js/product-form.js';
let content = fs.readFileSync(filePath, 'utf8');

const targetReturn = `    isSimulateDiscountActive,
    toggleSimulateDiscount,
    syncSimulateDiscountUI`;

const replacementReturn = `    isSimulateDiscountActive,
    toggleSimulateDiscount,
    syncSimulateDiscountUI,
    focusAndHighlightValidationTarget,
    canActivateTestMode,
    showPreviewTestModeAlert,
    hidePreviewTestModeAlert`;

if (!content.includes(targetReturn)) {
  console.error('Target return not found');
  process.exit(1);
}

content = content.replace(targetReturn, replacementReturn);

const targetWindow = `window.syncSimulateDiscountUI = ProductForm.syncSimulateDiscountUI;`;
const replacementWindow = `window.syncSimulateDiscountUI = ProductForm.syncSimulateDiscountUI;
window.focusAndHighlightValidationTarget = ProductForm.focusAndHighlightValidationTarget;
window.canActivateTestMode = ProductForm.canActivateTestMode;
window.showPreviewTestModeAlert = ProductForm.showPreviewTestModeAlert;
window.hidePreviewTestModeAlert = ProductForm.hidePreviewTestModeAlert;`;

if (!content.includes(targetWindow)) {
  console.error('Target window not found');
  process.exit(1);
}

content = content.replace(targetWindow, replacementWindow);
fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully patched ProductForm exports in js/product-form.js');
