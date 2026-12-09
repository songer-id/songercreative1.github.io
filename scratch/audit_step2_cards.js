const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const lines = pf.split('\n');

const step2Cards = [];
lines.forEach((l, i) => {
  if (l.includes('step2-section-card') || (l.includes('id="card-') && i > 12000)) {
    step2Cards.push(`${i + 1}: ${l.trim().slice(0, 120)}`);
  }
});
console.log('Cards in step 2:');
step2Cards.forEach(c => console.log(c));
