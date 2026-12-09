const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');
const lines = app.split('\n');

for (let i = 740; i < 775; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
