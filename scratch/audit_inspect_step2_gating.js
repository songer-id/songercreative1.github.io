const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');

const idx1 = lines.findIndex(l => l.includes('function renderFlashbackCard'));
console.log('renderFlashbackCard is at line', idx1 + 1);
console.log(lines.slice(idx1, idx1 + 35).join('\n'));

const idx2 = lines.findIndex(l => l.includes('function updateStep2CardGatingDOM'));
console.log('updateStep2CardGatingDOM is at line', idx2 + 1);
console.log(lines.slice(idx2, idx2 + 80).join('\n'));
