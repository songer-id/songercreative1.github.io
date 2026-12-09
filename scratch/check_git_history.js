const { execSync } = require('child_process');

try {
  const log = execSync('git log --grep="Kartu" -n 20 --oneline', { encoding: 'utf8' });
  console.log('GIT LOG KARTU:\n', log);
} catch (e) {
  console.error(e);
}

try {
  const log2 = execSync('git log --grep="Preview" -n 20 --oneline', { encoding: 'utf8' });
  console.log('GIT LOG PREVIEW:\n', log2);
} catch (e) {
  console.error(e);
}
