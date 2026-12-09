const fs = require('fs');

function scanFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  console.log(`\n=== SCANNING ${filePath} ===`);
  const lines = code.split('\n');
  const matchedLines = [];
  lines.forEach((l, i) => {
    const low = l.toLowerCase();
    if (low.includes('cart') || low.includes('grosir') || low.includes('kelipatan') || low.includes('max') || low.includes('qty') || low.includes('pricingcalculator')) {
      // Just sample some functions
      if (l.includes('function ') || l.includes(' = () =>') || l.includes(' = function')) {
        matchedLines.push(`L${i+1}: ${l.trim()}`);
      }
    }
  });
  console.log(`Matched function definitions (${matchedLines.length}):`);
  matchedLines.slice(0, 30).forEach(m => console.log('  ' + m));
}

scanFile('js/pdp.js');
scanFile('js/buyer-store.js');
scanFile('js/admin-app.js');
scanFile('js/db.js');

