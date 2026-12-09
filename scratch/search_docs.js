const fs = require('fs');
const path = require('path');

function searchDocs(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) searchDocs(full);
    else if (f.endsWith('.md')) {
      const c = fs.readFileSync(full, 'utf8');
      const lines = c.split('\n');
      lines.forEach((l, i) => {
        if (l.match(/edit\s*kartu|desain\s*kartu|pratinjau|uji\s*coba/i)) {
          if (l.match(/tombol|button|radius|rounded/i)) {
            console.log(`[${f}:${i+1}] ${l.trim().slice(0, 140)}`);
          }
        }
      });
    }
  }
}
searchDocs('docs');
