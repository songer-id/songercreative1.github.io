const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

let pos = 0;
while ((pos = pf.indexOf('SPEC_TITLE_RECOMMENDATIONS', pos)) !== -1) {
  const lineNo = pf.substring(0, pos).split('\n').length;
  console.log('SPEC_TITLE_RECOMMENDATIONS at line ' + lineNo);
  pos += 'SPEC_TITLE_RECOMMENDATIONS'.length;
}
