const { execSync } = require('child_process');

try {
  const log = execSync('git log -S "btn-step1-tab-design" -p -n 3', { encoding: 'utf8' });
  console.log(log.slice(0, 3000));
} catch (e) {
  console.error(e);
}
