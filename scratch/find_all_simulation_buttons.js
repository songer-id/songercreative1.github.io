const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const lines = content.split('\n');
const matches = [];
lines.forEach((l, idx) => {
  const low = l.toLowerCase();
  if (low.includes('simulasi diskon') || low.includes('btn-toggle-simulate') || low.includes('btn-simulate-discount') || low.includes('isdiscountsimulated') || low.includes('issimulatediscountactive')) {
    matches.push((idx + 1) + ': ' + l.trim());
  }
});
console.log(matches.join('\n'));
