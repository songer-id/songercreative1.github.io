const fs = require('fs');

const appJs = fs.readFileSync('js/admin-app.js', 'utf8');
console.log(appJs.split('\n').slice(715, 770).join('\n'));
