const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

const fn1Index = lines.findIndex(l => l.includes('function focusAndHighlightValidationTarget('));
const fn2Index = lines.findIndex(l => l.includes('function canActivateTestMode('));
const fn3Index = lines.findIndex(l => l.includes('function showPreviewTestModeAlert('));

console.log('focusAndHighlightValidationTarget starts at line:', fn1Index + 1);
console.log('canActivateTestMode starts at line:', fn2Index + 1);
console.log('showPreviewTestModeAlert starts at line:', fn3Index + 1);
