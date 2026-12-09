const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

// 1. Export in ProductForm
const targetExport = `    canActivateStep2DiscountSimulation
  };`;
const replExport = `    canActivateStep2DiscountSimulation,
    getPreviewMetricsConfig,
    setRatingSource,
    setSalesSource
  };`;

const normTargetExport = targetExport.replace(/\r?\n/g, eol);
const normReplExport = replExport.replace(/\r?\n/g, eol);

if (content.includes(normTargetExport)) {
  content = content.replace(normTargetExport, normReplExport);
  console.log('[OK] Export in ProductForm added');
} else {
  console.log('[SKIP] Target export not found or already added');
}

// 2. realRating fix
const targetRating = `        const realRating = (typeof DB !== 'undefined' && DB.getProductById && currentEditingId)
          ? DB.getProductById(currentEditingId)?.rating_avg
          : (primaryState.rating_avg ?? 5.0);`;

const replRating = `        const realRating = (typeof DB !== 'undefined' && DB.getProductById && currentEditingId && DB.getProductById(currentEditingId)?.rating_avg !== undefined && DB.getProductById(currentEditingId)?.rating_avg !== null)
          ? DB.getProductById(currentEditingId).rating_avg
          : (primaryState.rating_avg ?? 5.0);`;

const normTargetRating = targetRating.replace(/\r?\n/g, eol);
const normReplRating = replRating.replace(/\r?\n/g, eol);

if (content.includes(normTargetRating)) {
  content = content.replace(normTargetRating, normReplRating);
  console.log('[OK] realRating fix applied');
} else {
  console.log('[SKIP] Target realRating not found or already patched');
}

fs.writeFileSync('js/product-form.js', content, 'utf8');
console.log('Done!');
