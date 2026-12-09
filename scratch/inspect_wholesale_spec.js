const fs = require('fs');

if (fs.existsSync('tests/wholesale-variant.spec.js')) {
  console.log('=== tests/wholesale-variant.spec.js ===');
  console.log(fs.readFileSync('tests/wholesale-variant.spec.js', 'utf8'));
} else {
  console.log('NOT FOUND');
}

