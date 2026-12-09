const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const card2Start = content.indexOf('id="card-step1-card-info"');
const card2End = content.indexOf('id="step1-footer-actions"');
const card2Html = content.slice(card2Start, card2End);

const components = [
  'Informasi Kartu Produk',
  'section-step1-input6-labels',
  'section-step1-input7-footers',
  'section-step1-card-rating',
  'section-step1-card-sales',
  'Buka Tab Desain Kartu pada Preview Kartu Produk'
];

components.forEach(c => {
  const pos = card2Html.indexOf(c);
  console.log(`${c}: index ${pos}`);
});
