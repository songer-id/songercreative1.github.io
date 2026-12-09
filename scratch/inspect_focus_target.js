const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

const startIdx = pfLines.findIndex(l => l.includes('function focusAndHighlightValidationTarget'));
console.log('focusAndHighlightValidationTarget found at line:', startIdx + 1);
console.log(pfLines.slice(startIdx, startIdx + 60).join('\n'));
