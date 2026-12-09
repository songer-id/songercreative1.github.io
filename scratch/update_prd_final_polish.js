const fs = require('fs');
const path = require('path');

const prdPath = path.join(__dirname, '..', 'docs', 'PRD_PRODUCT_MASTER.md');
let content = fs.readFileSync(prdPath, 'utf8');

const targetStr = `  3. *Penyesuaian Ruang Bawah Form Step 2 (Desktop Only)*:
     - Mengeliminasi ruang kosong berlebih di bawah area tombol tindakan (\`#step2-footer-actions\`) pada desktop tanpa memengaruhi tampilan mobile.
     - Menetapkan \`padding-bottom: 0.75rem !important;\` (12px) pada \`#step2-cards-container\` dalam media query khusus desktop (\`@media (min-width: 640px)\`), selaras 100% konsisten dengan jarak antarkartu form (\`gap: 0.75rem\`), jarak kartu 7 ke footer, dan jarak subnavbar ke kartu 1 (\`padding-top: 0.75rem\`).
     - Menetapkan \`padding-bottom: 0 !important;\` pada \`#product-form-wrapper[data-step="2"]\` di desktop guna menetralkan utility class Tailwind \`sm:pb-12\` (48px).
     - Menetapkan \`padding-bottom: 0 !important;\` pada \`#admin-main-viewport:has(#view-product-form:not(.hidden))\` saat form produk aktif guna menetralkan padding bawah viewport desktop \`lg:p-8\` (32px).
     - Proteksi mobile: Aturan media query mobile (\`@media (max-width: 639px)\` dan \`@media (max-width: 640px)\`) tetap dipertahankan utuh 100% tanpa perubahan apa pun.`;

const replaceStr = `  3. *Penyelarasan Ruang Bawah Step 1 & Step 2, Tombol Flat Tanpa Shadow, dan Pembersihan Garis Berlebih*:
     - Menyamakan jarak bawah Step 1 dengan Step 2 pada desktop menjadi 0.75rem (12px): Menetapkan \`padding-bottom: 0.75rem !important;\` pada \`#step-pane-1\` dan \`#step2-cards-container\` dalam media query khusus desktop (\`@media (min-width: 640px)\`), serta menetralkan \`padding-bottom: 0 !important;\` pada \`#product-form-wrapper\` guna meniadakan \`sm:pb-12\` (48px).
     - Menghilangkan efek bayangan (shadow) pada seluruh tombol tindakan Step 1 (\`#btn-step-1-cancel\`, \`#btn-step-1-next\`) dan Step 2 (\`#btn-step-2-prev\`, \`#btn-save-draft\`, \`#btn-submit-product\`), menghasilkan tampilan tombol flat modern tanpa box-shadow/filter pada status normal, hover, maupun active.
     - Menghilangkan 2 garis horizontal berlebih pada Step 1 di bawah label "Model Kartu Produk *" dan "Foto Produk *" (menghapus wrapper \`border-b border-slate-100 pb-2\`), dengan tetap mempertahankan garis pemisah antarseksi (\`<hr class="border-slate-100" />\`).
     - Proteksi mobile: Seluruh media query mobile (\`@media (max-width: 639px)\` dan \`@media (max-width: 640px)\`) tetap dipertahankan utuh 100% tanpa regresi.`;

function safeReplace(str, target, replacement) {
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
  throw new Error('Target string not found in docs/PRD_PRODUCT_MASTER.md');
}

content = safeReplace(content, targetStr, replaceStr);
content = content.replace(/\r?\n/g, '\r\n');
fs.writeFileSync(prdPath, content, 'utf8');
console.log('docs/PRD_PRODUCT_MASTER.md successfully updated!');
