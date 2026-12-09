const fs = require('fs');
const path = require('path');

function searchDir(dir, term) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory() && f !== 'node_modules' && f !== '.git') {
      searchDir(full, term);
    } else if (stat.isFile() && (f.endsWith('.js') || f.endsWith('.html') || f.endsWith('.md'))) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes(term)) {
        console.log(`Found in ${full}`);
      }
    }
  }
}

searchDir('tests', 'cfg-simulate-countdown-preview');
searchDir('js', 'cfg-simulate-countdown-preview');
