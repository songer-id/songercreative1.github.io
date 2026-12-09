const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const start = pf.indexOf('function updateProductCardLivePreview(');
console.log('updateProductCardLivePreview starts at index:', start);
// let's find line number
const lines = pf.slice(0, start).split('\n');
console.log('Starts at line:', lines.length);

// Let's search all lines inside updateProductCardLivePreview
const allLines = pf.split('\n');
for (let i = lines.length - 1; i < lines.length + 300; i++) {
  if (allLines[i].includes('render') || allLines[i].includes('card') || allLines[i].includes('MiniPdp') || allLines[i].includes('html')) {
    console.log(`L${i+1}: ${allLines[i].trim().slice(0, 120)}`);
  }
}
