const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

let pos = 0;
while ((pos = pf.indexOf('Masukkan nilai komisi', pos)) !== -1) {
  const lineNo = pf.substring(0, pos).split('\n').length;
  console.log(`Line ${lineNo}: ${pf.split('\n')[lineNo - 1].trim()}`);
  pos += 'Masukkan nilai komisi'.length;
}
