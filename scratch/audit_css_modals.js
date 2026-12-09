const fs = require('fs');

const css = fs.readFileSync('css/admin.css', 'utf8');
const cssLines = css.split('\n');

const keywords = ['preview-scoped-modal', 'animate-modal-pop', 'btn-close-sim-modal', 'btn-confirm-validation-ok'];

keywords.forEach(kw => {
  console.log(`\n=== KEYWORD: ${kw} in css/admin.css ===`);
  cssLines.forEach((l, idx) => {
    if (l.includes(kw)) {
      console.log(`Line ${idx + 1}: ${l}`);
    }
  });
});
