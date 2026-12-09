const fs = require('fs');
const html = fs.readFileSync('scratch/step1_markup.html', 'utf8');

const idx3 = html.indexOf('id="section-step1-input3-cardmodel"');
const idx5 = html.indexOf('id="section-step1-input5-name"');
console.log(html.substring(idx3, idx5));
