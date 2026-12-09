const fs = require('fs');

console.log('=== SEARCHING --color-primary in JS ===\n');

fs.readdirSync('js').forEach(file => {
  if (file.endsWith('.js')) {
    const content = fs.readFileSync('js/' + file, 'utf8');
    if (content.includes('--color-primary')) {
      console.log(`js/${file} uses --color-primary`);
      const lines = content.split('\n');
      lines.forEach((l, i) => {
        if (l.includes('setProperty') && l.includes('--color-primary')) {
          console.log(`  Line ${i + 1}: ${l.trim()}`);
        }
      });
    }
  }
});
