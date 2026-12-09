const cp = require('child_process');
const out = cp.execSync('git show 30ef794 -- js/product-form.js', { encoding: 'utf8' });
console.log(out.slice(0, 4000));
