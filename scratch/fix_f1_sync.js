const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../js/product-form.js');
let code = fs.readFileSync(filePath, 'utf8');

const target = `          [inpF1Text, inpF1TextSide, inpF1TextMob].forEach(x => {
            if (x && x.value !== '') x.value = '';
            if (typeof x._syncDatalistControls === 'function') x._syncDatalistControls();
          });`;

const replacement = `          [inpF1Text, inpF1TextSide, inpF1TextMob].forEach(x => {
            if (x) {
              if (x.value !== '') x.value = '';
              if (typeof x._syncDatalistControls === 'function') x._syncDatalistControls();
            }
          });`;

if (!code.includes(target)) {
  console.error('Target not found in product-form.js');
  process.exit(1);
}

code = code.replace(target, replacement);

// Also ensure updateProductCardLivePreview() is called inside syncF1Str before return
const targetRet1 = `syncFooterControlsUI();
            syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
            return;
          } finally {`;

const replRet1 = `syncFooterControlsUI();
            syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
            updateProductCardLivePreview();
            return;
          } finally {`;

code = code.replace(targetRet1, replRet1);

const targetRet2 = `syncFooterControlsUI();
          syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
          return;
        }`;

const replRet2 = `syncFooterControlsUI();
          syncFooterInlineValidation({ showRequired: false, showLength: true, showSimilarity: true });
          updateProductCardLivePreview();
          return;
        }`;

code = code.replace(targetRet2, replRet2);

fs.writeFileSync(filePath, code, 'utf8');
console.log('Fixed f1 sync in product-form.js');
