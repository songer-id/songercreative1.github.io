const fs = require('fs');
const js = fs.readFileSync('js/db.js', 'utf8');

const idx = js.indexOf('demoProducts');
if (idx !== -1) {
  console.log(js.substring(idx, idx + 1000));
}
