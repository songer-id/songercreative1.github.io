const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

const regex = /function buildCardConfigObject[\s\S]*?return/i;
const match = content.match(regex);
if (match) {
  console.log(match[0].slice(0, 2000));
} else {
  // search for card_config
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if (l.includes('card_config:') || l.includes('card_config =') || l.includes('collectCardConfig')) {
      console.log(`${idx + 1}: ${l}`);
    }
  });
}
