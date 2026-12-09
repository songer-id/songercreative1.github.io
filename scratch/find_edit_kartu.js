const fs = require('fs');
const glob = fs.readdirSync('js');
for (const f of glob) {
  if (!f.endsWith('.js')) continue;
  const content = fs.readFileSync('js/' + f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if ((l.includes('Edit') || l.includes('edit')) && (l.includes('Kartu') || l.includes('kartu') || l.includes('Card') || l.includes('card'))) {
      console.log(`[${f}:${idx+1}] ${l.trim().slice(0, 120)}`);
    }
  });
}
