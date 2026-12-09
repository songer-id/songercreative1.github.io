const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
const start = lines.findIndex(l => l.includes('function updateProductCardLivePreview('));
console.log('updateProductCardLivePreview is at line', start + 1);
console.log(lines.slice(start, start + 180).join('\n'));
