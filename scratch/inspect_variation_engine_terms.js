const fs = require('fs');
const code = fs.readFileSync('js/variation-engine.js', 'utf8');

console.log('=== Checking wholesale/multiple/max_order in VariationEngine ===');
['wholesale', 'multiple', 'max_order', 'min_order', 'kelipatan'].forEach(term => {
  const matches = [];
  code.split('\n').forEach((l, i) => {
    if (l.toLowerCase().includes(term)) matches.push(`L${i+1}: ${l.trim()}`);
  });
  console.log(`Term "${term}": ${matches.length} matches`);
  matches.forEach(m => console.log('  ' + m));
});  