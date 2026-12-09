const fs = require('fs');
const path = require('path');

const prdPath = path.join(__dirname, '..', 'docs', 'PRD_PRODUCT_MASTER.md');
let content = fs.readFileSync(prdPath, 'utf8');

const targetStr = "     - Menghilangkan padding-bottom ganda pada mobile (`#wizard-form-col` `padding-bottom: 0 !important;` dan `#step2-cards-container` `padding-bottom: 1rem !important;`), memangkas 64px trailing blank space berlebih di bawah form.";

const additionStr = `     - Menghilangkan padding-bottom ganda pada mobile (\`#wizard-form-col\` \`padding-bottom: 0 !important;\` dan \`#step2-cards-container\` \`padding-bottom: 1rem !important;\`), memangkas 64px trailing blank space berlebih di bawah form.
  3. *Penyesuaian Ruang Bawah Form Step 2 (Desktop Only)*:
     - Mengeliminasi ruang kosong berlebih di bawah area tombol tindakan (\`#step2-footer-actions\`) pada desktop tanpa memengaruhi tampilan mobile.
     - Menetapkan \`padding-bottom: 0.75rem !important;\` (12px) pada \`#step2-cards-container\` dalam media query khusus desktop (\`@media (min-width: 640px)\`), selaras 100% konsisten dengan jarak antarkartu form (\`gap: 0.75rem\`), jarak kartu 7 ke footer, dan jarak subnavbar ke kartu 1 (\`padding-top: 0.75rem\`).
     - Menetapkan \`padding-bottom: 0 !important;\` pada \`#product-form-wrapper[data-step="2"]\` di desktop guna menetralkan utility class Tailwind \`sm:pb-12\` (48px).
     - Menetapkan \`padding-bottom: 0 !important;\` pada \`#admin-main-viewport:has(#view-product-form:not(.hidden))\` saat form produk aktif guna menetralkan padding bawah viewport desktop \`lg:p-8\` (32px).
     - Proteksi mobile: Aturan media query mobile (\`@media (max-width: 639px)\` dan \`@media (max-width: 640px)\`) tetap dipertahankan utuh 100% tanpa perubahan apa pun.`;

if (content.includes(targetStr)) {
  content = content.replace(targetStr, additionStr);
} else {
  const targetCRLF = targetStr.replace(/\n/g, '\r\n');
  const additionCRLF = additionStr.replace(/\n/g, '\r\n');
  if (content.includes(targetCRLF)) {
    content = content.replace(targetCRLF, additionCRLF);
  } else {
    throw new Error('Target string not found in docs/PRD_PRODUCT_MASTER.md');
  }
}

// Ensure consistent CRLF
content = content.replace(/\r?\n/g, '\r\n');
fs.writeFileSync(prdPath, content, 'utf8');
console.log('Successfully updated docs/PRD_PRODUCT_MASTER.md!');
