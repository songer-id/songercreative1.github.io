const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

// check mentions of accordion, collapse, hidden in step 2 cards
const lines = content.split('\n');
const matches = [];
lines.forEach((l, idx) => {
  if (l.includes('card-step2-sales') || l.includes('combination-matrix-section') || l.includes('card-extra-service') || l.includes('step2-section-card')) {
    if (l.includes('class') || l.includes('style') || l.includes('hidden') || l.includes('collapse') || l.includes('toggle')) {
      matches.push((idx + 1) + ': ' + l.trim().substring(0, 120));
    }
  }
});
console.log(matches.slice(0, 30).join('\n'));
