const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const card2Match = pf.match(/id="card-step1-card-info"[\s\S]*?id="step1-footer-actions"/);
if (card2Match) {
  const card2Text = card2Match[0];
  console.log('Card 2 length:', card2Text.length);
  console.log('Has labels:', card2Text.includes('section-step1-input6-labels'));
  console.log('Has footers:', card2Text.includes('section-step1-input7-footers'));
  console.log('Has rating:', card2Text.includes('section-step1-card-rating'));
  console.log('Has cfg-show-rating:', card2Text.includes('cfg-show-rating'));
} else {
  console.log('card2Match not found');
}
