const fs = require('fs');

function printContext(filePath, startLine, endLine) {
  console.log(`\n========================================`);
  console.log(`FILE: ${filePath} (Lines ${startLine}-${endLine})`);
  console.log(`========================================`);
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');
  for (let i = startLine - 1; i < endLine && i < lines.length; i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
}

// 1. Pricing Calculator wholesale lines 365-420
printContext('js/pricing-calculator.js', 365, 420);

// 2. pdp.js addItemToCart and stepMult
printContext('js/pdp.js', 900, 930);
printContext('js/pdp.js', 1395, 1450);
printContext('js/pdp.js', 1535, 1560);

