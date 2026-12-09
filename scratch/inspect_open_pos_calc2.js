const fs = require('fs');
const code = fs.readFileSync('js/admin-app.js', 'utf8');

const idx = code.indexOf('function openPosCalculator');
console.log(code.slice(idx + 1500, idx + 3500));

