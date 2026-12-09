const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', 'css', 'admin.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Target 1: line 864-870 in css/admin.css
const target1 = `/* Hilangkan padding pembatas viewport saat form produk aktif agar subnav menempel rapat di top 0 */
/* Hilangkan padding pembatas viewport saat form produk aktif agar subnav menempel rapat di top 0 */
#admin-main-viewport:has(#view-product-form:not(.hidden)) {
  padding-top: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}`;

const replace1 = `/* Hilangkan padding pembatas viewport saat form produk aktif agar subnav menempel rapat di top 0 dan tanpa padding bawah berlebih */
#admin-main-viewport:has(#view-product-form:not(.hidden)) {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}`;

// Target 2: lines 3447-3459 in css/admin.css
const target2 = `/* JARAK VERTICAL SERAGAM 0.75rem (12px) KONSISTEN */
#step2-cards-container {
  display: flex !important;
  flex-direction: column !important;
  gap: 0.75rem !important;
  /* 12px seragam antar-kartu dan footer */
  padding-top: 0.75rem !important;
  /* 12px jarak persis dari subnavbar ke kartu pertama */
  padding-bottom: 2.5rem !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}`;

const replace2 = `/* JARAK VERTICAL SERAGAM 0.75rem (12px) KONSISTEN */
#step2-cards-container {
  display: flex !important;
  flex-direction: column !important;
  gap: 0.75rem !important;
  /* 12px seragam antar-kartu dan footer */
  padding-top: 0.75rem !important;
  /* 12px jarak persis dari subnavbar ke kartu pertama */
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

@media (min-width: 640px) {
  /* Desktop Step 2: Jarak Bawah Compact & Konsisten 0.75rem (12px) dengan Jarak Antarkartu */
  #step2-cards-container {
    padding-bottom: 0.75rem !important;
  }

  /* Hilangkan padding-bottom berlebih dari pembungkus form di Step 2 Desktop */
  #product-form-wrapper[data-step="2"],
  #product-form-wrapper:has(#step-pane-2:not(.hidden)) {
    padding-bottom: 0 !important;
  }
}`;

function safeReplace(str, target, replacement, label) {
  const targetCRLF = target.replace(/\r?\n/g, '\r\n');
  const replacementCRLF = replacement.replace(/\r?\n/g, '\r\n');
  if (str.includes(targetCRLF)) {
    return str.replace(targetCRLF, replacementCRLF);
  }
  const targetLF = target.replace(/\r?\n/g, '\n');
  const replacementLF = replacement.replace(/\r?\n/g, '\n');
  if (str.includes(targetLF)) {
    return str.replace(targetLF, replacementLF);
  }
  throw new Error(`Failed to find target for: ${label}`);
}

css = safeReplace(css, target1, replace1, 'Target 1: admin-main-viewport padding-bottom');
css = safeReplace(css, target2, replace2, 'Target 2: desktop step2-cards-container & product-form-wrapper');

// Ensure consistent CRLF
css = css.replace(/\r?\n/g, '\r\n');

fs.writeFileSync(cssPath, css, 'utf8');
console.log('Successfully updated css/admin.css!');
