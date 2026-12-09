const fs = require('fs');
let code = fs.readFileSync('js/product-form.js', 'utf8').replace(/\r\n/g, '\n');

const t1 = '  function buildShopeeDrawerHtml(actionType) {';
console.log('Target 1 (buildShopeeDrawerHtml):', code.includes(t1));

const t2 = `    // Diskon Bulanan
    const hasDiscount = Boolean(primaryState.has_discount);
    const discPercent = parseFloat(primaryState.discount_percent) || 0;
    const simDiscCb = document.getElementById('cfg-simulate-countdown-preview');
    const simDiscCbMob = document.getElementById('cfg-simulate-countdown-preview-mob');
    const isSimulateDisc = Boolean((simDiscCb && simDiscCb.checked) || (simDiscCbMob && simDiscCbMob.checked));
    const effHasDiscount = hasDiscount || isSimulateDisc;

    let effMinPrice = baseMin;
    let effMaxPrice = baseMax;

    if (effHasDiscount) {
      if (hasDiscount && discPercent > 0) {
        effMinPrice = Math.round(baseMin * (1 - (discPercent / 100)));
        effMaxPrice = Math.round(baseMax * (1 - (discPercent / 100)));
      } else {
        effMinPrice = Math.round(baseMin * 0.5);
        effMaxPrice = Math.round(baseMax * 0.5);
      }
    }`;
console.log('Target 2 (buildShopeeDrawer range):', code.includes(t2));

const t3 = `      let unitPriceAfterDiscount = displayBasePrice;
      let step2StrikePrice = displayBasePrice;
      if (effHasDiscount) {
        if (hasDiscount && discPercent > 0) {
          unitPriceAfterDiscount = Math.round(displayBasePrice * (1 - (discPercent / 100)));
        } else {
          unitPriceAfterDiscount = Math.round(displayBasePrice * 0.5);
          step2StrikePrice = displayBasePrice * 2;
        }
      }`;
console.log('Target 3 count in code:', code.split(t3).length - 1);

const t4 = `    // 3. Hitung diskon promo harian / bulanan & simulasi
    let hasDiscount = false;
    let discPercent = 0;
    let discountedPrice = basePrice;
    const toggleDaily = document.getElementById('toggle-promo-daily') || document.getElementById('toggle-monthly-discount');
    const isDiscChecked = toggleDaily ? toggleDaily.checked : (primaryState.has_daily_promo || primaryState.has_monthly_discount);
    if (isDiscChecked && basePrice > 0) {
      const discTypeSelect = document.getElementById('select-promo-discount-type') || document.getElementById('select-monthly-discount-type');
      const discValInput = document.getElementById('input-promo-discount-value') || document.getElementById('input-discount-val');
      const dType = discTypeSelect?.value || primaryState.discount_type || 'percent';
      const rawDVal = discValInput ? discValInput.value : primaryState.discount_value;
      const dVal = (rawDVal !== '' && rawDVal !== null && rawDVal !== undefined) ? (parseFloat(rawDVal) || 0) : 0;
      if (dVal > 0) {
        hasDiscount = true;
        if (dType === 'percent') {
          discPercent = Math.min(99, Math.round(dVal));
          discountedPrice = Math.round(basePrice * (1 - (discPercent / 100)));
        } else {
          discPercent = basePrice > 0 ? Math.min(99, Math.round((dVal / basePrice) * 100)) : 0;
          discountedPrice = Math.max(0, basePrice - dVal);
        }
      }
    }`;
console.log('Target 4 (Step 1 discount calc):', code.includes(t4));

const t5 = `      // PISAHKAN: baseMin & baseMax murni dari variasi utama produk (TIDAK ditambah extrasActivePrice)
      const baseMin = rawMinUnit;
      const baseMax = rawMaxUnit;

      let effMinPrice = baseMin;
      let effMaxPrice = baseMax;
      let effMinStrike = baseMin;
      let effMaxStrike = baseMax;

      if (effHasDiscount) {
        if (hasDiscount && discPercent > 0) {
          effMinPrice = Math.round(baseMin * (1 - (discPercent / 100)));
          effMaxPrice = Math.round(baseMax * (1 - (discPercent / 100)));
        } else {
          effMinPrice = Math.round(baseMin * 0.5);
          effMaxPrice = Math.round(baseMax * 0.5);
          effMinStrike = baseMin * 2;
          effMaxStrike = baseMax * 2;
        }
      }

      const isAllVariationsSelected = checkAllVariationsSelected();

      // Hitung harga dasar kombinasi aktif (jika variasi dipilih atau produk tunggal)
      const comboUnitBase = v1Price + v2Price + v3Price + v4Price;
      // PISAHKAN: displayBasePrice murni harga produk utama (TIDAK ditambah extrasActivePrice)
      const displayBasePrice = comboUnitBase > 0 ? comboUnitBase : (parseFloat(primaryState.price || 0) || effFinalPrice);

      let unitPriceAfterDiscount = displayBasePrice;
      let step2StrikePrice = displayBasePrice;
      if (effHasDiscount) {
        if (hasDiscount && discPercent > 0) {
          unitPriceAfterDiscount = Math.round(displayBasePrice * (1 - (discPercent / 100)));
        } else {
          unitPriceAfterDiscount = Math.round(displayBasePrice * 0.5);
          step2StrikePrice = displayBasePrice * 2;
        }
      }`;
console.log('Target 5 (Step 2 PDP price calc):', code.includes(t5));
