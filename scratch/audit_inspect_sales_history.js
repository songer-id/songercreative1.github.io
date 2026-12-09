const fs = require('fs');
const cp = require('child_process');

try {
  const out = cp.execSync('git log -S "cfg-sales" --oneline', { encoding: 'utf8' });
  console.log('Commits touching cfg-sales:');
  console.log(out);
} catch (e) {
  console.error(e);
}
