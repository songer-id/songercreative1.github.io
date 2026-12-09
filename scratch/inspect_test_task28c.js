const fs = require('fs');
if (fs.existsSync('scratch/test_task28c_exhaustive.js')) {
  console.log(fs.readFileSync('scratch/test_task28c_exhaustive.js', 'utf8').substring(0, 1200));
}
