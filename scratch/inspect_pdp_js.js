const fs = require('fs');
if (fs.existsSync('js/pdp.js')) {
  const pdp = fs.readFileSync('js/pdp.js', 'utf8');
  console.log('pdp.js lines:', pdp.split('\n').length);
  const matches = pdp.match(/modal|dialog|popup/gi) || [];
  console.log('pdp.js modal matches:', matches.length);
  const lines = pdp.split('\n');
  lines.forEach((l, idx) => {
    if (/modal|dialog|popup/i.test(l)) {
      console.log(`${idx + 1}: ${l.trim().slice(0, 100)}`);
    }
  });
}
