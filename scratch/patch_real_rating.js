const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const target = `        const realRating = (typeof DB !== 'undefined' && DB.getProductById && currentEditingId)
          ? DB.getProductById(currentEditingId)?.rating_avg
          : (primaryState.rating_avg ?? 5.0);`;

const replacement = `        const realRating = (typeof DB !== 'undefined' && DB.getProductById && currentEditingId && DB.getProductById(currentEditingId)?.rating_avg !== undefined && DB.getProductById(currentEditingId)?.rating_avg !== null)
          ? DB.getProductById(currentEditingId).rating_avg
          : (primaryState.rating_avg ?? 5.0);`;

const normTarget = target.replace(/\r?\n/g, eol);
const normReplacement = replacement.replace(/\r?\n/g, eol);

if (!content.includes(normTarget)) {
  throw new Error('Target not found for realRating fix');
}
content = content.replace(normTarget, normReplacement);
fs.writeFileSync('js/product-form.js', content, 'utf8');
console.log('realRating fix applied!');
