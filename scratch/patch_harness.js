const fs = require('fs');

let code = fs.readFileSync('scratch/verify_max_order_modal_variants.js', 'utf8');

const target = `function updateProductCardLivePreview() {}`;
const replacement = `function updateProductCardLivePreview() {}
function bindModalScopeEvents() {}
function bindModalPeriodEvents() {}`;

code = code.replace(target, replacement);
fs.writeFileSync('scratch/verify_max_order_modal_variants.js', code, 'utf8');
console.log('Updated verify_max_order_modal_variants.js harness stubs');

