const fs = require('fs');

let code = fs.readFileSync('scratch/verify_tooltips_and_single_max_order.js', 'utf8');

const oldBlock = `const tooltipTargets = [
  { id: 'Maks. Jumlah Pembelian (Single)', pattern: /id="section-single-max-order"[\\s\\S]{1,400}btn-help-popover[\\s\\S]{1,400}admin-help-tooltip/ },
  { id: 'Maks. Jumlah Pembelian (Variant Card)', pattern: /function renderVariantMaxOrderSection[\\s\\S]{1,600}btn-help-popover[\\s\\S]{1,600}admin-help-tooltip/ },
  { id: 'Berat Paket', pattern: /id="input-package-weight"[\\s\\S]{1,400}btn-help-popover[\\s\\S]{1,400}admin-help-tooltip/i, alt: /Berat Paket[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Ukuran Paket', pattern: /Ukuran Paket[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Sistem COD', pattern: /Sistem COD[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Dukungan Kurir', pattern: /Dukungan Kurir[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ }
];

tooltipTargets.forEach(t => {
  const ok = t.pattern.test(productFormCode) || (t.alt && t.alt.test(productFormCode));
  assert.ok(ok, \`Tooltip missing or invalid markup for \${t.id}\`);
  console.log(\`  ✓ \${t.id}: present with .btn-help-popover and .admin-help-tooltip\`);
});`;

const newBlock = `const singleLabelMatch = productFormCode.match(/id="section-single-max-order"[\\s\\S]{1,600}?wrapper-max-order-type/);
assert.ok(singleLabelMatch && !singleLabelMatch[0].includes('btn-help-popover'), 'Single max order tooltip must be removed per task spec');
console.log('  ✓ Maks. Jumlah Pembelian (Single): tooltip removed per task spec');

const tooltipTargets = [
  { id: 'Maks. Jumlah Pembelian (Variant Card)', pattern: /function renderVariantMaxOrderSection[\\s\\S]{1,600}btn-help-popover[\\s\\S]{1,600}admin-help-tooltip/ },
  { id: 'Berat Paket', pattern: /id="input-package-weight"[\\s\\S]{1,400}btn-help-popover[\\s\\S]{1,400}admin-help-tooltip/i, alt: /Berat Paket[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Ukuran Paket', pattern: /Ukuran Paket[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Sistem COD', pattern: /Sistem COD[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ },
  { id: 'Dukungan Kurir', pattern: /Dukungan Kurir[\\s\\S]{1,300}btn-help-popover[\\s\\S]{1,300}admin-help-tooltip/ }
];

tooltipTargets.forEach(t => {
  const ok = t.pattern.test(productFormCode) || (t.alt && t.alt.test(productFormCode));
  assert.ok(ok, \`Tooltip missing or invalid markup for \${t.id}\`);
  console.log(\`  ✓ \${t.id}: present with .btn-help-popover and .admin-help-tooltip\`);
});`;

code = code.replace(oldBlock, newBlock);
fs.writeFileSync('scratch/verify_tooltips_and_single_max_order.js', code, 'utf8');
console.log('Updated verify_tooltips_and_single_max_order.js');

