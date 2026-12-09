const fs = require('fs');
const testFile = fs.readFileSync('tests/product-preview.spec.js', 'utf8');

testFile.split('\n').forEach((l, i) => {
  if (l.includes('cfg-simulate-countdown-preview') || l.includes('Simulasi Diskon') || l.includes('simulat')) {
    console.log(`L${i+1}: ${l}`);
  }
});
