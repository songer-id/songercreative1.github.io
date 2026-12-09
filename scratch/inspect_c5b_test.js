const fs = require('fs');
const content = fs.readFileSync('scratch/test_task210c5b_min_order.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('ring-amber-400') || l.includes('focusAndHighlight') || l.includes('scroll')) {
    console.log('Line ' + (idx + 1) + ': ' + l.trim());
  }
});
