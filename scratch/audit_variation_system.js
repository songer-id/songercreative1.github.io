const fs = require('fs');

function inspectVariationEngine() {
  const code = fs.readFileSync('js/variation-engine.js', 'utf8');
  console.log('=== VARIATION ENGINE INSPECTION ===');
  // Find key exports and methods
  const lines = code.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('window.VariationEngine') || l.includes('function ') && !l.startsWith('    ')) {
      console.log(`L${i+1}: ${l.trim()}`);
    }
  });
}

function searchTermsInFile(filePath, terms) {
  const code = fs.readFileSync(filePath, 'utf8');
  console.log(`\n=== SEARCHING IN ${filePath} ===`);
  const lines = code.split('\n');
  terms.forEach(term => {
    const matches = [];
    lines.forEach((l, i) => {
      if (l.toLowerCase().includes(term.toLowerCase())) {
        matches.push(`L${i+1}: ${l.trim()}`);
      }
    });
    console.log(`-- Term: "${term}" (Matches: ${matches.length}) --`);
    matches.slice(0, 10).forEach(m => console.log('  ' + m));
    if (matches.length > 10) console.log(`  ... and ${matches.length - 10} more`);
  });
}

inspectVariationEngine();
searchTermsInFile('js/pricing-calculator.js', ['wholesale', 'multiple', 'max_order', 'calculate']);
searchTermsInFile('js/buyer-store.js', ['wholesale', 'order_multiple', 'max_order', 'checkMultiple', 'validateCart']);
searchTermsInFile('js/pdp.js', ['wholesale', 'order_multiple', 'max_order', 'changeQty', 'addToCart']);
searchTermsInFile('js/admin-app.js', ['wholesale', 'order_multiple', 'max_order', 'addToCart', 'posCheckout']);

