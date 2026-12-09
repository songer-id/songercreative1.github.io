const cp = require('child_process');
try {
  const out = cp.execSync('git log -S "sales-color" --oneline', { encoding: 'utf8' });
  console.log('Commits touching sales-color:', out);
} catch (e) {
  console.log('Error:', e.message);
}

try {
  const out2 = cp.execSync('git log -S "sales_color" --oneline', { encoding: 'utf8' });
  console.log('Commits touching sales_color:', out2);
} catch (e) {
  console.log('Error:', e.message);
}
