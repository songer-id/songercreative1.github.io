const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

function checkPattern(name, str) {
  const count = content.split(str).length - 1;
  console.log(`${name}: found ${count} times`);
}

checkPattern('captureCardDesignSnapshot fallback', `      admin_card_preview_metrics: primaryState.admin_card_preview_metrics ? JSON.parse(JSON.stringify(primaryState.admin_card_preview_metrics)) : {
        rating: { source: 'auto', manual_value: null },
        sales: { source: 'auto', manual_value: null }
      }`);

checkPattern('primaryState init', `    admin_card_preview_metrics: {
      rating: { source: 'auto', manual_value: null },
      sales: { source: 'auto', manual_value: null }
    },`);

checkPattern('resetFormState', `      admin_card_preview_metrics: {
        rating: { source: 'auto', manual_value: null },
        sales: { source: 'auto', manual_value: null }
      },`);

checkPattern('loadProductForEdit', `      admin_card_preview_metrics: (prod.admin_card_preview_metrics && typeof prod.admin_card_preview_metrics === 'object') ? JSON.parse(JSON.stringify(prod.admin_card_preview_metrics)) : {
        rating: { source: 'auto', manual_value: null },
        sales: { source: 'auto', manual_value: null }
      },`);

checkPattern('renderForm vars', `    const footerTextsHistory = (typeof DB !== 'undefined' && DB.getFooterTextsHistory) ? DB.getFooterTextsHistory() : ['Proses Cepat & Garansi Kualitas', 'Siap Kirim Seluruh Indonesia', 'Layanan Pelanggan Ramah', 'Bahan Premium Berkualitas', 'Garansi Uang Kembali Jika Cacat', 'Pengiriman Cepat & Aman'];`);

checkPattern('Card 2 small text comment', `<!-- Teks Informasi Kecil di Card 2 -->`);

checkPattern('desktop accordion-body-text-info', `<div id="accordion-body-text-info" class="hidden p-3 border-t border-slate-100 space-y-3" role="region" aria-labelledby="btn-accordion-text-info">`);

checkPattern('mobile accordion-body-text-info-mob', `<div id="accordion-body-text-info-mob" class="hidden p-3 border-t border-slate-100 space-y-3" role="region" aria-labelledby="btn-accordion-text-info-mob">`);

checkPattern('getPreviewMetricsConfig function', `  function getPreviewMetricsConfig() {`);

checkPattern('live preview metrics resolution comment', `    // Resolusi Metrik Pratinjau Admin (Task SC-ADMIN-CARD-METRIC-SOURCES-10)`);
