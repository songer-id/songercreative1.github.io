const fs = require('fs');
const db = fs.readFileSync('js/db.js', 'utf8');

['sku', 'barcode', 'condition'].forEach(k => {
  let pos = 0;
  console.log('=== ' + k + ' in db.js ===');
  while ((pos = db.indexOf(k, pos)) !== -1) {
    const lineNo = db.substring(0, pos).split('\n').length;
    console.log('Line ' + lineNo + ': ' + db.split('\n')[lineNo - 1].trim());
    pos += k.length;
  }
});
