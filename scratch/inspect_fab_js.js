const fs = require('fs');
const c = fs.readFileSync('js/product-form.js', 'utf8');
const lines = c.split('\n');
[26697, 32158, 32269, 32844].forEach(lineNum => {
  console.log('--- Around line ' + lineNum + ' ---');
  for (let i = Math.max(0, lineNum - 6); i < Math.min(lines.length, lineNum + 15); i++) {
    console.log((i+1) + ': ' + lines[i]);
  }
});
