const fs = require('fs');
const app = fs.readFileSync('js/admin-app.js', 'utf8');
const lines = app.split('\n');

for (let i = 325; i < 375; i++) {
  console.log(`L${i+1}: ${lines[i]}`);
}
