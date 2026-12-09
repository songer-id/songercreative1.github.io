const fs = require('fs');
const code = fs.readFileSync('js/product-form.js', 'utf8');

function findFunction(name) {
  console.log(`\n=== FUNCTION: ${name} ===`);
  const idx = code.indexOf(`function ${name}`);
  if (idx === -1) {
    console.log('NOT FOUND');
    return;
  }
  const nextFn = code.indexOf('function ', idx + 10);
  console.log(code.slice(idx, nextFn !== -1 ? Math.min(idx + 1500, nextFn) : idx + 1500));
}

findFunction('isMatWholesaleActive');
findFunction('renderWholesaleModalMarkup');
findFunction('saveProduct');
findFunction('initEditMode');

