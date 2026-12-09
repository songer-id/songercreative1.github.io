const fs = require('fs');
const path = require('path');

function searchFiles(dir, pattern) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'brain'].includes(entry.name)) {
        searchFiles(fullPath, pattern);
      }
    } else if (/\.(js|html|md)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      let idx = 0;
      while ((idx = content.indexOf(pattern, idx)) !== -1) {
        const lineNo = content.substring(0, idx).split('\n').length;
        const line = content.split('\n')[lineNo - 1];
        console.log(`${fullPath}:${lineNo}: ${line.trim()}`);
        idx += pattern.length;
      }
    }
  }
}

searchFiles('.', 'Input/Pilih');
searchFiles('.', 'Accordion Input');
