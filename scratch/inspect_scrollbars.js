const fs = require('fs');

console.log('=== SCROLLBAR AUDIT ===\n');

['css/admin.css', 'css/style.css'].forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('scrollbar') || l.includes('overflow-y')) {
      console.log(`${f}:${i + 1}: ${l.trim()}`);
    }
  });
});
