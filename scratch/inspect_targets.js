const fs = require('fs');
let content = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = content.includes('\r\n');
console.log('File has CRLF:', isCRLF);
content = content.replace(/\r\n/g, '\n');

function findBlock(title, startMatch, endMatch) {
  const startIdx = content.indexOf(startMatch);
  if (startIdx === -1) {
    console.log(`[NOT FOUND] ${title} start: ${startMatch.slice(0, 40)}`);
    return;
  }
  const endIdx = content.indexOf(endMatch, startIdx);
  if (endIdx === -1) {
    console.log(`[NOT FOUND] ${title} end: ${endMatch.slice(0, 40)}`);
    return;
  }
  console.log(`[FOUND] ${title} (len: ${endIdx + endMatch.length - startIdx})`);
}

findBlock('Tooltip 1: normal max order label', 
  '<div class="flex items-center gap-1.5 pb-1">\n                  <label for="input-normal-max-order"',
  'Maks. jumlah pembelian diatur pada level produk. Pengaturan ini membatasi maks. jumlah produk yang dapat dibeli per pesanan atau per periode waktu tertentu.\n                    </div>\n                  </div>\n                </div>'
);

findBlock('Date helpers at 1712',
  '// Helper: Tanggal & Waktu Lokal untuk Pengaturan Periode Maksimal Order\n  function getTodayDateString() {',
  'return `${year}-${month}-${day}`;\n  }\n'
);

findBlock('Single period render',
  'if (primaryState.max_order_type === \'per_period\') {\n      const period = primaryState.max_order_period || {\n        start_date: getTodayDateString(),',
  'return \'\';\n  }\n\n  // =====================================================================\n  // EVENT BINDING: MAKSIMAL ORDER PRODUK TUNGGAL (DROPDOWN ACCORDION)\n  // ====================================================================='
);

findBlock('Single period events',
  'function bindSinglePeriodEvents() {',
  'function bindSinglePerOrderEvents() {'
);

findBlock('Modal scope render',
  'const period = modalDraftPeriod || {\n      start_date: getTodayDateString(),',
  'return `\n      <div class="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">'
);
