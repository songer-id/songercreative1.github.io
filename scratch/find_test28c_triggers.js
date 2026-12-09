const fs = require('fs');
const content = fs.readFileSync('scratch/test_task28c_exhaustive.js', 'utf8');

const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('btn-preview-mode-test')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
