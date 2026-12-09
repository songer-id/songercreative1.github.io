const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /function updateProductCardLivePreview[\s\S]*?function getCardMetricsHtml/i;
const match = content.match(regex);
if (match) {
  console.log(match[0].slice(0, 3000));
} else {
  // search for preview function
  const lines = content.split('\n');
  const idx = lines.findIndex(l => l.includes('updateProductCardLivePreview'));
  console.log('Found at line', idx + 1);
  console.log(lines.slice(idx, idx + 120).join('\n'));
}
