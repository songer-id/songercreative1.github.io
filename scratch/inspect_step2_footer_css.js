const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');

const regex = /step2-footer-actions[^{]*\{[^}]*\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
  console.log(m[0]);
}

const mediaRegex = /@media[^{]*\{([\s\S]*?step2-footer-actions[\s\S]*?\})/g;
while ((m = mediaRegex.exec(css)) !== null) {
  console.log('--- Media query block ---');
  console.log(m[0].substring(0, 500));
}
