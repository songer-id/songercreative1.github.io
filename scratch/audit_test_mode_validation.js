const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const pfLines = pf.split('\n');

// Find references to canActivateTestMode and isPreviewTestMode
console.log('=== canActivateTestMode references ===');
pfLines.forEach((l, idx) => {
  if (l.includes('canActivateTestMode')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});

console.log('\n=== isPreviewTestMode references ===');
pfLines.forEach((l, idx) => {
  if (l.includes('isPreviewTestMode')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});

console.log('\n=== previewTestState.sidebarTab references ===');
pfLines.forEach((l, idx) => {
  if (l.includes('sidebarTab')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
