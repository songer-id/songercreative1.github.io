const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

function applyReplace(name, target, replacement) {
  const normTarget = target.replace(/\r?\n/g, eol);
  const normReplacement = replacement.replace(/\r?\n/g, eol);

  const idx = content.indexOf(normTarget);
  if (idx === -1) throw new Error(`Target not found for: ${name}`);
  const secondIdx = content.indexOf(normTarget, idx + normTarget.length);
  if (secondIdx !== -1) throw new Error(`Target not unique for: ${name}`);

  content = content.slice(0, idx) + normReplacement + content.slice(idx + normTarget.length);
  console.log(`[OK] ${name}`);
}

// 1. primaryState init
applyReplace('primaryState init rating_avg',
`    sales_count: 0,
    admin_card_preview_metrics: {`,
`    rating_avg: 5.0,
    sales_count: 0,
    admin_card_preview_metrics: {`
);

// 2. resetFormState
applyReplace('resetFormState rating_avg',
`      sales_count: 0,
      admin_card_preview_metrics: {`,
`      rating_avg: 5.0,
      sales_count: 0,
      admin_card_preview_metrics: {`
);

// 3. loadProductForEdit
applyReplace('loadProductForEdit rating_avg',
`      sales_count: (prod.sales_count !== undefined && prod.sales_count !== null && !isNaN(parseInt(prod.sales_count))) ? parseInt(prod.sales_count, 10) : 0,
      admin_card_preview_metrics: (prod.admin_card_preview_metrics && typeof prod.admin_card_preview_metrics === 'object') ? JSON.parse(JSON.stringify(prod.admin_card_preview_metrics)) : {`,
`      rating_avg: (prod.rating_avg !== undefined && prod.rating_avg !== null && !isNaN(parseFloat(prod.rating_avg))) ? parseFloat(prod.rating_avg) : 5.0,
      sales_count: (prod.sales_count !== undefined && prod.sales_count !== null && !isNaN(parseInt(prod.sales_count))) ? parseInt(prod.sales_count, 10) : 0,
      admin_card_preview_metrics: (prod.admin_card_preview_metrics && typeof prod.admin_card_preview_metrics === 'object') ? JSON.parse(JSON.stringify(prod.admin_card_preview_metrics)) : {`
);

fs.writeFileSync('js/product-form.js', content, 'utf8');
console.log('rating_avg patched successfully!');
