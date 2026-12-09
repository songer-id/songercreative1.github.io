const fs = require('fs');
if (fs.existsSync('scratch/test_actual_scroll.js')) {
  console.log(fs.readFileSync('scratch/test_actual_scroll.js', 'utf8').substring(0, 1000));
} else {
  console.log('not found');
}
