const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');
const matches = pf.match(/<div[^>]*class="[^"]*step1-section-card[^"]*"[^>]*>[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>/g);
if (matches) {
  matches.forEach(m => console.log(m.replace(/\s+/g, ' ')));
} else {
  console.log('No matches');
}
