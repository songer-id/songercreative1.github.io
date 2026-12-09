const fs = require('fs');

if (fs.existsSync('scratch/audit_task27a_playwright.js')) {
  console.log(fs.readFileSync('scratch/audit_task27a_playwright.js', 'utf8').slice(0, 1500));
}
