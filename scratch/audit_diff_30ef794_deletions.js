const cp = require('child_process');
const out = cp.execSync('git show 30ef794 -- js/product-form.js', { encoding: 'utf8' });
const lines = out.split('\n');
const deletions = lines.filter(l => l.startsWith('-') && !l.startsWith('---'));
console.log('Total deleted lines:', deletions.length);
deletions.forEach((l, idx) => {
  if (l.includes('accordion') || l.includes('sales') || l.includes('rating') || l.includes('cfg-') || l.includes('color') || l.includes('style')) {
    console.log(`${idx}: ${l}`);
  }
});
