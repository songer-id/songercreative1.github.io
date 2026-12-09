const fs = require('fs');
const path = require('path');

function searchInDir(dir, pattern) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (file === 'node_modules' || file === '.git' || file === 'scratch' || file === '.gemini') continue;
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchInDir(fullPath, pattern);
    } else if (file.endsWith('.js') || file.endsWith('.html') || file.endsWith('.css')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((l, i) => {
        if (pattern.test(l)) {
          console.log(`[${file}:${i+1}] ${l.trim().slice(0, 120)}`);
        }
      });
    }
  }
}

console.log('--- Searching for "Edit Kartu" ---');
searchInDir('.', /edit\s*kartu/i);

console.log('--- Searching for "Uji Coba" ---');
searchInDir('.', /uji\s*coba/i);

console.log('--- Searching for "Pratinjau" ---');
searchInDir('.', /pratinjau/i);
