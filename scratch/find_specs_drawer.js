const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Search all occurrences of drawers or modals in preview/Step 2
const matches = [];
const lines = pf.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('btn-close-spec-drawer') || l.includes('spec-drawer') || l.includes('specDrawer') || l.includes('openSpecDrawer') || l.includes('Spesifikasi & Tabel Ukuran') || l.includes('Spesifikasi Produk') || l.includes('Detail Produk')) {
    matches.push(`${idx + 1}: ${l.trim().slice(0, 100)}`);
  }
});
console.log('Matches:', matches.slice(0, 30));
