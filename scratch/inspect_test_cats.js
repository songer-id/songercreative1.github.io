const fs = require('fs');

const testFiles = fs.readdirSync('tests');
console.log('Test files:', testFiles);

testFiles.forEach(tf => {
  if (tf.endsWith('.js')) {
    const content = fs.readFileSync('tests/' + tf, 'utf8');
    if (content.includes('select-prod-category') || content.includes('category_id') || content.includes('goToStep')) {
      console.log(`=== In tests/${tf} ===`);
      const lines = content.split('\n');
      lines.forEach((l, idx) => {
        if (l.includes('category') || l.includes('goToStep')) {
          console.log(`L${idx + 1}: ${l.trim()}`);
        }
      });
    }
  }
});
