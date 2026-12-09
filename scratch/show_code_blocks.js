const fs = require('fs');
const lines = fs.readFileSync('js/product-form.js', 'utf8').split(/\r?\n/);

function show(title, start, count) {
  console.log(`=== ${title} (lines ${start}-${start+count-1}) ===`);
  for (let i = start - 1; i < start - 1 + count; i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
}

show('captureCardDesignSnapshot', 428, 7);
show('primaryState init', 1040, 7);
show('resetFormState', 2495, 7);
show('loadProductForEdit', 2971, 7);
show('renderForm vars', 3452, 6);
show('Card 2 end', 3860, 12);
show('desktop accordion-body-text-info', 3991, 26);
show('desktop accordion-body-text-info rating to end', 4015, 72);
show('mobile accordion-body-text-info-mob', 4429, 26);
show('mobile accordion-body-text-info-mob rating to end', 4453, 72);
show('getPreviewMetricsConfig', 5066, 16);
show('setRatingSource & setSalesSource', 5082, 16);
show('syncMetricSourcesDOM', 5096, 45);
show('updateProductCardLivePreview metrics resolution', 12385, 45);
