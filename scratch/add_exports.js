const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const target = `    canActivateStep2DiscountSimulation
  };`;
const replacement = `    canActivateStep2DiscountSimulation,
    getPreviewMetricsConfig,
    setRatingSource,
    setSalesSource
  };`;

const normTarget = target.replace(/\r?\n/g, eol);
const normReplacement = replacement.replace(/\r?\n/g, eol);

if (!content.includes(normTarget)) {
  throw new Error('Target not found for export');
}
content = content.replace(normTarget, normReplacement);
fs.writeFileSync('js/product-form.js', content, 'utf8');
console.log('Export added successfully!');
