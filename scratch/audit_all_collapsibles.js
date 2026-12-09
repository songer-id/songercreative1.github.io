const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

const collapsibles = [];
lines.forEach((l, i) => {
  if (
    l.includes('accordion') ||
    l.includes('toggle-') ||
    l.includes('is-collapsed') ||
    l.includes('aria-expanded') ||
    l.includes('.classList.toggle(\'hidden\')') ||
    l.includes('.classList.add(\'hidden\')') ||
    l.includes('chevron')
  ) {
    if (l.includes('function') || l.includes('onclick') || l.includes('addEventListener') || l.includes('btn-accordion') || l.includes('btn-toggle')) {
      collapsibles.push(`${i + 1}: ${l.trim().slice(0, 120)}`);
    }
  }
});
console.log('Collapsible triggers count:', collapsibles.length);
collapsibles.forEach(c => console.log(c));
