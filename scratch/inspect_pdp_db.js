const fs = require('fs');

['js/pdp.js', 'js/buyer-store.js', 'js/admin-app.js'].forEach(file => {
  const code = fs.readFileSync(file, 'utf8');
  console.log(`\n=== SEARCHING DB CALLS IN ${file} ===`);
  const lines = code.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('DB.getProduct') || l.includes('DB.getMaterials') || l.includes('DB.getFinishings') || l.includes('getProduct')) {
      console.log(`L${i+1}: ${l.trim()}`);
    }
  });
});

