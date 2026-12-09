const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const cards = [
  'card-step2-info',
  'card-step2-sales',
  'card-step2-shipping',
  'card-step2-promo',
  'card-step2-description',
  'card-step2-specs',
  'card-step2-others'
];

cards.forEach(cardId => {
  const idx = content.indexOf(`id="${cardId}"`);
  if (idx !== -1) {
    const chunk = content.substring(idx - 100, idx + 150);
    console.log(`=== ${cardId} ===\n${chunk}\n`);
  } else {
    console.log(`=== ${cardId} NOT FOUND ===`);
  }
});
