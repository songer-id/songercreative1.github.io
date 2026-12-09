const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');

const fnIdx = app.indexOf('function applyTheme(');
if (fnIdx !== -1) {
  console.log(app.slice(fnIdx, fnIdx + 1200));
}
