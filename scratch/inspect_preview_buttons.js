const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Search for any button inside updateProductCardLivePreview or renderMiniPdp
const fnIdx = pf.indexOf('function updateProductCardLivePreview(');
if (fnIdx !== -1) {
  const snippet = pf.slice(fnIdx, fnIdx + 20000);
  const buttonMatches = snippet.match(/<button[^>]*>[\s\S]*?<\/button>/gi) || [];
  console.log('Total buttons found in updateProductCardLivePreview snippet:', buttonMatches.length);
  buttonMatches.forEach((btn, i) => {
    console.log(`Button ${i+1}: ${btn.replace(/\s+/g, ' ').slice(0, 150)}`);
  });
}
