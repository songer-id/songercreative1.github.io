const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8');
const target = '${primaryState.footer_bg_color || defThemeColor}';
const replacement = '${primaryState.footer_bg_color || getPrimaryThemeColor()}';

if (!code.includes(target)) {
  console.error('Target not found!');
  process.exit(1);
}

code = code.split(target).join(replacement);
fs.writeFileSync('js/product-form.js', code, 'utf8');
console.log('Fixed defThemeColor in js/product-form.js');
