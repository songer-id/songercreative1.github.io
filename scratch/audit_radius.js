const fs = require('fs');

const pf = fs.readFileSync('js/product-form.js', 'utf8');
const html = fs.readFileSync('admin.html', 'utf8');
const css = fs.readFileSync('css/admin.css', 'utf8');

function countRadii(content, name) {
  const counts = {};
  const regex = /rounded(?:-(none|sm|md|lg|xl|2xl|3xl|full))?/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    const val = m[1] || 'DEFAULT (4px)';
    counts[val] = (counts[val] || 0) + 1;
  }
  console.log(`=== RADII COUNTS IN ${name} ===`);
  console.log(counts);
}

countRadii(pf, 'product-form.js');
countRadii(html, 'admin.html');

// Let's also check button and input classes in product-form.js
const btnMatches = pf.match(/class="[^"]*rounded-[^"]*"/g) || [];
const btnRadii = {};
btnMatches.forEach(b => {
  if (b.includes('btn') || b.includes('button')) {
    const r = b.match(/rounded-([a-z0-9]+)/);
    if (r) btnRadii[r[1]] = (btnRadii[r[1]] || 0) + 1;
  }
});
console.log('=== BUTTON RADII IN product-form.js ===', btnRadii);
