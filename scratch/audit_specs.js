const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

// Find all occurrences of Accordion Input/Pilih patterns
console.log('--- Custom selects / Accordion triggers ---');
const regex = /custom-select-[a-z0-9-]+/g;
const customSelects = [...new Set(pf.match(regex))];
console.log('Custom select IDs:', customSelects);

// Search for placeholder with Input
const placeholderRegex = /placeholder="[^"]*Input[^"]*"/g;
const placeholders = [...new Set(pf.match(placeholderRegex))];
console.log('Placeholders with Input:', placeholders);

// Search for placeholder text in spans or inputs
const spanPlaceholders = pf.match(/<span[^>]*class="[^"]*text-slate-400[^"]*"[^>]*>[^<]*<\/span>/g);
console.log('Span placeholders (first 10):', (spanPlaceholders || []).slice(0, 10));
