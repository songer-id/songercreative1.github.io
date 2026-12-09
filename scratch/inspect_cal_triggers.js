const fs = require('fs');

const code = fs.readFileSync('d:/pos-songer-creative/js/product-form.js', 'utf8');

// Find all occurrences of btn-calendar-period-end-date and btn-calendar-modal-period-end-date
console.log('=== SEARCH FOR END DATE CALENDAR TRIGGERS ===');
const lines = code.split('\n');
lines.forEach((l, i) => {
  if (l.includes('btn-calendar-period-end-date') || l.includes('btn-calendar-modal-period-end-date') || l.includes('btnCalEnd')) {
    console.log(`${i + 1}: ${l}`);
  }
});

