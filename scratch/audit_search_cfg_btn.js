const cp = require('child_process');
try {
  const out = cp.execSync('git grep "cfg-btn"', { encoding: 'utf8' });
  console.log(out);
} catch (e) {
  console.log('Error/No matches:', e.message);
}
