const fs = require('fs');
const cssAdmin = fs.readFileSync('css/admin.css', 'utf8');
const cssStyle = fs.readFileSync('css/style.css', 'utf8');

console.log('=== CSS VARIABLES AUDIT ===\n');

function findVars(css, name) {
  const matches = css.match(/--[a-zA-Z0-9_-]+:\s*[^;]+;/g) || [];
  const unique = Array.from(new Set(matches.map(m => m.split(':')[0])));
  console.log(`${name} defines ${unique.length} variables:`);
  unique.forEach(v => console.log('  ' + v));
}

findVars(cssAdmin, 'css/admin.css');
findVars(cssStyle, 'css/style.css');
