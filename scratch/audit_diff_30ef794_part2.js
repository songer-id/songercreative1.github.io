const cp = require('child_process');
const out = cp.execSync('git show 30ef794 -- js/product-form.js', { encoding: 'utf8' });
const lines = out.split('\n');
const start = lines.findIndex(l => l.includes('accordion-group-text-info') || l.includes('cfg-sales') || l.includes('rating'));
console.log(lines.slice(start, start + 200).join('\n'));
