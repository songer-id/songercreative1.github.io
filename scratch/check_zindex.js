const fs = require('fs');
const glob = ['css/admin.css', 'css/style.css', 'css/storefront.css', 'css/theme-editor.css'];
glob.forEach(f => {
  if (fs.existsSync('d:/pos-songer-creative/' + f)) {
    const content = fs.readFileSync('d:/pos-songer-creative/' + f, 'utf8');
    if (content.includes('99999')) {
      console.log(`Found 99999 in ${f}`);
    }
  }
});
console.log('Done searching CSS');

