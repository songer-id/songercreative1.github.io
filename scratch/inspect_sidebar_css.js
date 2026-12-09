const fs = require('fs');
const css = fs.readFileSync('css/admin.css', 'utf8');
const lines = css.split('\n');

lines.forEach((l, i) => {
  if (l.includes('admin-sidebar-hover-expand') || l.includes('admin-main-sidebar') || l.includes('sidebar-collapsed')) {
    console.log(`css/admin.css:${i + 1}: ${l.trim()}`);
  }
});
