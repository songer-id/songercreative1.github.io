const fs = require('fs');
const path = require('path');

const targetPath = path.resolve(__dirname, '../js/product-form.js');
let content = fs.readFileSync(targetPath, 'utf8');
const isCRLF = content.includes('\r\n');
const lines = content.split(/\r?\n/);

let startIdx = -1;
let endIdx = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('placeholder="Tulis deskripsi produk di sini..."') && lines[i+1] && lines[i+1].includes('>${(() => {')) {
    startIdx = i + 1;
    for (let j = startIdx; j < startIdx + 15; j++) {
      if (lines[j] && lines[j].includes('})()}</div>')) {
        endIdx = j;
        break;
      }
    }
    break;
  }
}

console.log('startIdx:', startIdx, 'endIdx:', endIdx);

if (startIdx !== -1 && endIdx !== -1) {
  const replacementLines = [
    '                >${(() => {',
    '                  const desc = primaryState.description || \'\';',
    '                  if (!desc.trim()) return \'\';',
    '                  const hasTags = /<[a-z][\\s\\S]*>/i.test(desc);',
    '                  if (hasTags) return sanitizeProductDescriptionHtml(desc);',
    '                  return desc.split(/\\r?\\n\\r?\\n/).map(p => `<p>${escapeHtml(p).replace(/\\r?\\n/g, \'<br>\')}</p>`).join(\'\');',
    '                })()}</div>'
  ];

  lines.splice(startIdx, endIdx - startIdx + 1, ...replacementLines);

  const newline = isCRLF ? '\r\n' : '\n';
  fs.writeFileSync(targetPath, lines.join(newline), 'utf8');
  console.log('Successfully replaced lines!');
} else {
  console.error('Could not find start/end lines');
  process.exit(1);
}
