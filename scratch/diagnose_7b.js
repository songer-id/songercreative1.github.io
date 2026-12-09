const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  const page = await browser.newPage();
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('create-product');
  });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    const radType = document.querySelector('input[name="product_type_radio"][value="physical"]');
    if (radType) { radType.checked = true; radType.dispatchEvent(new Event('change')); }
    const radCard = document.querySelector('input[name="card_variant_radio"][value="C"]');
    if (radCard) { radCard.checked = true; radCard.dispatchEvent(new Event('change')); }
  });
  await page.waitForTimeout(300);

  const diag = await page.evaluate(() => {
    const el = document.getElementById('cfg-footer-bg-hex-side');
    const cs = getComputedStyle(el);
    return {
      height: cs.height,
      minHeight: cs.minHeight,
      maxHeight: cs.maxHeight,
      boxSizing: cs.boxSizing,
      padding: cs.padding,
      border: cs.border,
      lineHeight: cs.lineHeight,
      className: el.className
    };
  });
  console.log('Hex input computed styles:', diag);

  // Now diagnose goToStep(2) validation failure
  await page.evaluate(() => {
    if (typeof primaryState !== 'undefined') {
      primaryState.images = [{ id: 'img-1', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', is_primary: true }];
      primaryState.image_url = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff';
      primaryState.name = 'Sepatu Olahraga Pria Original';
    }
    const nameInp = document.getElementById('input-prod-name');
    if (nameInp) {
      nameInp.value = 'Sepatu Olahraga Pria Original';
      nameInp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  const errors = await page.evaluate(() => {
    const s1Errors = [];
    const addS1Error = (msg) => s1Errors.push(msg);

    // Let's run goToStep(2) validations directly
    if (!primaryState.product_type || (primaryState.product_type !== 'physical' && primaryState.product_type !== 'non_physical')) {
      addS1Error('Pilih Jenis Produk');
    }
    if (primaryState.is_active && !primaryState.card_variant) {
      addS1Error('Pilih Jenis Model Kartu Produk');
    }
    if (primaryState.is_active && (!primaryState.images || primaryState.images.length === 0) && !primaryState.image_url) {
      addS1Error('Foto produk wajib');
    }
    if (!primaryState.name || primaryState.name.trim().length < 5) {
      addS1Error('Nama Produk wajib');
    }
    if (primaryState.is_active && primaryState.card_variant !== 'B' && primaryState.show_badge === true) {
      const input1 = document.getElementById('input-custom-label-1');
      const input2 = document.getElementById('input-custom-label-2');
      const wrapper2 = document.getElementById('wrapper-custom-label-2');
      const isLabel2Visible = wrapper2 ? !wrapper2.classList.contains('hidden') : false;
      const l1Val = (input1?.value || primaryState.custom_labels?.[0] || '').trim();
      const l2Val = (isLabel2Visible && input2 ? input2.value : (isLabel2Visible ? (primaryState.custom_labels?.[1] || '') : '')).trim();
      if (!l1Val) addS1Error('Label 1 wajib');
      if (isLabel2Visible && !l2Val) addS1Error('Label 2 wajib');
    }
    if (primaryState.is_active && primaryState.card_variant === 'C') {
      const inpF1TextSide = document.getElementById('input-card-footer-text-side');
      const f1Text = (inpF1TextSide ? inpF1TextSide.value : (primaryState.card_footer_text || '')).trim();
      if (!f1Text) addS1Error('Footer 1 wajib');
      const containerF2 = document.getElementById('container-card-footer-2');
      const isF2Visible = containerF2 && !containerF2.classList.contains('hidden');
      if (isF2Visible) {
        const inpF2TextSide = document.getElementById('input-card-footer-2-text-side');
        const f2Text = (inpF2TextSide ? inpF2TextSide.value : (primaryState.card_footer_2_text || '')).trim();
        if (!f2Text) addS1Error('Footer 2 wajib');
      }
    }
    return { s1Errors, primaryState, currentStep };
  });

  console.log('goToStep validation diag:', errors);

  await browser.close();
})();
