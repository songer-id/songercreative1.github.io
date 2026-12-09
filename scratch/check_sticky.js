const fs = require('fs');
const admin = fs.readFileSync('admin.html', 'utf8');

const regex = /sticky/g;
let m;
while ((m = regex.exec(admin)) !== null) {
  console.log('admin.html sticky at', m.index);
  console.log(admin.substring(m.index - 50, m.index + 150));
}
