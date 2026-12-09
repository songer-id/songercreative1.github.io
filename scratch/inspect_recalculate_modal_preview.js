const fs = require('fs');
const code = fs.readFileSync('js/admin-app.js', 'utf8');

const idx = code.indexOf('function recalculateModalPreview');
console.log('=== recalculateModalPreview ===');
console.log(code.slice(idx, idx + 2000));

