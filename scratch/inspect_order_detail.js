const fs = require('fs');
const htmlLines = fs.readFileSync('admin.html', 'utf8').split('\n');

console.log(htmlLines.slice(650, 715).join('\n'));
