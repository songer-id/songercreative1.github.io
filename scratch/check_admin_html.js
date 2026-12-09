const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');

['btn-step-1-cancel', 'btn-step-2-prev', 'btn-save-draft', 'btn-expand-preview-sidebar', 'btn-fab-live-preview'].forEach(id => {
  if (html.includes(id)) {
    console.log(`Found ${id} in admin.html`);
  }
});
console.log('Done checking admin.html');
