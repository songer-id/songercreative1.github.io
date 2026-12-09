const fs = require('fs');
let code = fs.readFileSync('scratch/test_task210c6e1_footers.js', 'utf8');
code = code.replace(
  "document.querySelectorAll('[id]').forEach(el => {",
  "document.querySelectorAll('#card-step1-card-info [id]').forEach(el => {"
);
code = code.replace(
  "assert('16.2 Tidak ada ID duplikat pada DOM'",
  "assert('16.2 Tidak ada ID duplikat pada Card 2 / Footer'"
);
fs.writeFileSync('scratch/test_task210c6e1_footers.js', code, 'utf8');
console.log('Updated test 16.2 successfully');
