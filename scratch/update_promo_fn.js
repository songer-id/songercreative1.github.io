const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8');

const isCrlf = code.includes('\r\n');
if (isCrlf) code = code.replace(/\r\n/g, '\n');

const oldPromoFn = `  function getActivePromoValidationInfo() {
    // 1. Evaluasi Promo Bulanan
    const toggleMonthlyEl = document.getElementById('toggle-promo-monthly');
    const isMonthlyChecked = toggleMonthlyEl
      ? toggleMonthlyEl.checked
      : Boolean(primaryState.auto_monthly_promo || primaryState.include_in_monthly_promo);
    const selectMonthlyTypeEl = document.getElementById('select-monthly-promo-type');
    const mType = selectMonthlyTypeEl ? selectMonthlyTypeEl.value : (primaryState.monthly_discount_type || 'percent');
    const inputMonthlyValEl = document.getElementById('input-monthly-promo-value');
    const rawMVal = inputMonthlyValEl ? inputMonthlyValEl.value : primaryState.monthly_discount_value;
    const mNum = (rawMVal !== '' && rawMVal !== null && rawMVal !== undefined) ? parseFloat(rawMVal) : NaN;

    const isMonthlyValid = Boolean(
      isMonthlyChecked &&
      !isNaN(mNum) &&
      mNum > 0 &&
      (mType !== 'percent' || mNum <= 100)
    );

    // 2. Evaluasi Promo Harian
    const toggleDailyEl = document.getElementById('toggle-promo-daily') || document.getElementById('toggle-monthly-discount');
    const isDailyChecked = toggleDailyEl
      ? toggleDailyEl.checked
      : Boolean(primaryState.has_daily_promo || primaryState.has_monthly_discount);
    const selectDailyTypeEl = document.getElementById('select-promo-discount-type') || document.getElementById('select-monthly-discount-type');
    const dType = selectDailyTypeEl ? selectDailyTypeEl.value : (primaryState.discount_type || 'percent');
    const inputDailyValEl = document.getElementById('input-promo-discount-value') || document.getElementById('input-discount-val');
    const rawDVal = inputDailyValEl ? inputDailyValEl.value : primaryState.discount_value;
    const dNum = (rawDVal !== '' && rawDVal !== null && rawDVal !== undefined) ? parseFloat(rawDVal) : NaN;
    const inputPromoLabelEl = document.getElementById('input-promo-label');
    const rawPromoLabel = inputPromoLabelEl ? inputPromoLabelEl.value : primaryState.monthly_promo_label;
    const promoLabel = (rawPromoLabel !== undefined && rawPromoLabel !== null ? String(rawPromoLabel) : '').trim();

    const isDailyValid = Boolean(
      isDailyChecked &&
      !isNaN(dNum) &&
      dNum > 0 &&
      promoLabel.length > 0 &&
      (dType !== 'percent' || dNum <= 100)
    );`;

const newPromoFn = `  function getActivePromoValidationInfo() {
    // 1. Evaluasi Promo Bulanan
    const toggleMonthlyEl = document.getElementById('toggle-promo-monthly');
    const isMonthlyChecked = toggleMonthlyEl
      ? Boolean(toggleMonthlyEl.checked || primaryState.auto_monthly_promo || primaryState.include_in_monthly_promo)
      : Boolean(primaryState.auto_monthly_promo || primaryState.include_in_monthly_promo);
    const selectMonthlyTypeEl = document.getElementById('select-monthly-promo-type');
    const mType = (selectMonthlyTypeEl && selectMonthlyTypeEl.value) ? selectMonthlyTypeEl.value : (primaryState.monthly_discount_type || 'percent');
    const inputMonthlyValEl = document.getElementById('input-monthly-promo-value');
    let rawMVal = (inputMonthlyValEl && inputMonthlyValEl.value !== '') ? inputMonthlyValEl.value : primaryState.monthly_discount_value;
    if (rawMVal === '' || rawMVal === null || rawMVal === undefined) {
      rawMVal = primaryState.monthly_discount_value;
    }
    const mNum = (rawMVal !== '' && rawMVal !== null && rawMVal !== undefined) ? parseFloat(rawMVal) : NaN;

    const isMonthlyValid = Boolean(
      isMonthlyChecked &&
      !isNaN(mNum) &&
      mNum > 0 &&
      (mType !== 'percent' || mNum <= 100)
    );

    // 2. Evaluasi Promo Harian
    const toggleDailyEl = document.getElementById('toggle-promo-daily') || document.getElementById('toggle-monthly-discount');
    const isDailyChecked = toggleDailyEl
      ? Boolean(toggleDailyEl.checked || primaryState.has_daily_promo || primaryState.has_monthly_discount)
      : Boolean(primaryState.has_daily_promo || primaryState.has_monthly_discount);
    const selectDailyTypeEl = document.getElementById('select-promo-discount-type') || document.getElementById('select-monthly-discount-type');
    const dType = (selectDailyTypeEl && selectDailyTypeEl.value) ? selectDailyTypeEl.value : (primaryState.discount_type || 'percent');
    const inputDailyValEl = document.getElementById('input-promo-discount-value') || document.getElementById('input-discount-val');
    let rawDVal = (inputDailyValEl && inputDailyValEl.value !== '') ? inputDailyValEl.value : primaryState.discount_value;
    if (rawDVal === '' || rawDVal === null || rawDVal === undefined) {
      rawDVal = primaryState.discount_value;
    }
    const dNum = (rawDVal !== '' && rawDVal !== null && rawDVal !== undefined) ? parseFloat(rawDVal) : NaN;
    const inputPromoLabelEl = document.getElementById('input-promo-label');
    let rawPromoLabel = (inputPromoLabelEl && inputPromoLabelEl.value !== '') ? inputPromoLabelEl.value : primaryState.monthly_promo_label;
    if (rawPromoLabel === undefined || rawPromoLabel === null) {
      rawPromoLabel = primaryState.monthly_promo_label;
    }
    const promoLabel = (rawPromoLabel !== undefined && rawPromoLabel !== null ? String(rawPromoLabel) : '').trim();

    const isDailyValid = Boolean(
      isDailyChecked &&
      !isNaN(dNum) &&
      dNum > 0 &&
      promoLabel.length > 0 &&
      (dType !== 'percent' || dNum <= 100)
    );`;

if (!code.includes(oldPromoFn)) {
  console.log('Error: oldPromoFn not found in code');
  process.exit(1);
}

code = code.replace(oldPromoFn, newPromoFn);
if (isCrlf) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync('js/product-form.js', code, 'utf8');
console.log('Successfully updated getActivePromoValidationInfo fallback');
