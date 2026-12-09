const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('cardAccordionState') || l.includes('AccordionState') || l.includes('AccordionOpen')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
