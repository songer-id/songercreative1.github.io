const cp = require('child_process');
try {
  const out = cp.execSync('git log -G "sales.*color|color.*sales" --oneline js/product-form.js', { encoding: 'utf8' });
  console.log('Commits matching sales.*color:');
  console.log(out);
} catch (e) {
  console.log('No matches or error:', e.message);
}
