const fs = require('fs');

const files = ['js/product-form.js', 'js/pdp.js', 'admin.html', 'js/buyer-store.js', 'css/admin.css'];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  console.log(`\n================ FILE: ${file} ================`);

  lines.forEach((l, i) => {
    const lower = l.toLowerCase();
    if (lower.includes('informasi penjualan') || 
        lower.includes('lengkapi data berikut') || 
        lower.includes('simulasi berhasil') || 
        lower.includes('keranjang') && (lower.includes('modal') || lower.includes('alert') || lower.includes('berhasil')) ||
        lower.includes('uji coba') && lower.includes('modal')) {
      console.log(`${file}:${i+1}: ${l.trim()}`);
    }
  });
});
