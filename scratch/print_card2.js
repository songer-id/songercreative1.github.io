const fs = require('fs');
const html = fs.readFileSync('scratch/step1_markup.html', 'utf8');
const lines = html.split('\n');
console.log(lines.slice(175, 290).join('\n'));
