const fs = require('fs');
const html = fs.readFileSync('scratch/step1_markup.html', 'utf8');
const lines = html.split('\n');
console.log(lines.slice(0, 180).join('\n'));
