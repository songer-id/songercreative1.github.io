const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

let bindLine = -1;
lines.forEach((l, i) => {
  if (l.includes('function bindRichTextEditorEvents')) {
    bindLine = i;
  }
});

console.log('bindRichTextEditorEvents found at line: ' + (bindLine + 1));
if (bindLine !== -1) {
  for (let i = bindLine; i < bindLine + 100; i++) {
    console.log((i + 1) + ': ' + lines[i]);
  }
}
