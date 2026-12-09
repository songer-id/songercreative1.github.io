const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /id="([^"]+)"/g;
let m;
const ids = [];
while ((m = regex.exec(html)) !== null) {
  if (m[1].includes('view') || m[1].includes('main') || m[1].includes('admin') || m[1].includes('sidebar') || m[1].includes('nav') || m[1].includes('header') || m[1].includes('content') || m[1].includes('product')) {
    ids.push(m[1]);
  }
}
console.log('Key IDs in index.html:\n', ids);
