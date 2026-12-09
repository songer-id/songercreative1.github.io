const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');
const p2Start = content.indexOf('<div id="step-pane-2"');
const p2End = content.indexOf('<!-- END STEP PANE 2 -->') !== -1 
  ? content.indexOf('<!-- END STEP PANE 2 -->') 
  : content.indexOf('</form>', p2Start);

const p2Snippet = content.substring(p2Start, p2End > p2Start ? p2End : p2Start + 40000);
const regex = /id=["']([^"']+)["']/g;
const ids = [];
let m;
while ((m = regex.exec(p2Snippet)) !== null) {
  ids.push(m[1]);
}

console.log('Total IDs found in Step 2 template:', ids.length);
console.log('Cards & sections in Step 2:');
ids.filter(id => id.includes('card') || id.includes('section') || id.includes('input') || id.includes('table') || id.includes('subnav')).forEach(id => console.log(' - ' + id));
