const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
const idx = lines.findIndex(l => l.includes('function getCardConfigFromDOM'));
console.log('getCardConfigFromDOM is at line', idx + 1);
console.log(lines.slice(idx, idx + 80).join('\n'));
