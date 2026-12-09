const fs = require('fs');
const c = fs.readFileSync('css/admin.css', 'utf8');
const lines = c.split('\n');
[1054, 1710, 2560, 3178].forEach(lineNum => {
  console.log('--- Around line ' + lineNum + ' ---');
  for (let i = Math.max(0, lineNum - 8); i < Math.min(lines.length, lineNum + 15); i++) {
    console.log((i+1) + ': ' + lines[i]);
  }
});
