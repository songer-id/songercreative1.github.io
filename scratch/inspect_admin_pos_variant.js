const fs = require('fs');
const code = fs.readFileSync('js/admin-app.js', 'utf8');

const lines = code.split('\n');
console.log('=== admin-app.js variant click handling ===');
lines.forEach((l, i) => {
  if (l.includes('has_variants') || l.includes('openCustomMeterModal') || l.includes('openVariantModal') || l.includes('isCustomMeter')) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});

