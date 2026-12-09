const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');
const lines = html.split('\n');

[152, 376, 476, 504].forEach(target => {
  console.log(`--- Around line ${target} ---`);
  for (let i = Math.max(0, target - 5); i < Math.min(lines.length, target + 15); i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
});
