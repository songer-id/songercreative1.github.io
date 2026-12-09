const fs = require('fs');

const appJs = fs.readFileSync('js/admin-app.js', 'utf8');
const lines = appJs.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('navigate:') || l.includes('navigate =') || l.includes('function navigate(')) {
    console.log(`Line ${idx + 1}: ${l}`);
  }
});
