const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const cardIds = ['card-step2-info', 'card-step2-sales', 'card-step2-shipping', 'card-step2-promo', 'card-step2-description', 'card-step2-specs', 'card-step2-others'];
cardIds.forEach(id => {
  const search = 'id="' + id + '"';
  const idx = pf.indexOf(search);
  if (idx !== -1) {
    const chunk = pf.substring(idx, idx + 500);
    const h2Match = chunk.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
    console.log(id, ':', h2Match ? h2Match[0].replace(/\s+/g, ' ') : 'NO H2');
  } else {
    console.log(id, 'NOT FOUND');
  }
});
