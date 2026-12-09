const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('add-product');
    ProductForm.initCreate();

    // Skenario 7
    for (const vCode of ['A', 'B', 'C']) {
      const rad = document.querySelector(`input[name="card_variant_radio"][value="${vCode}"]`);
      if (rad) {
        rad.checked = true;
        rad.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = vCode;
      ProductForm.selectCardPresetOption('border-radius', 4);
      ProductForm.updateProductCardLivePreview();
    }
  });
  const check = await page.evaluate(() => {
    return {
      setsA: DB.getSettings()?.card_variants_config?.variant_a?.border_radius,
      setsB: DB.getSettings()?.card_variants_config?.variant_b?.border_radius,
      setsC: DB.getSettings()?.card_variants_config?.variant_c?.border_radius,
      psCfg: ProductForm.getPrimaryState()?.card_config
    };
  });
  console.log('After S7:', check);

  // Now Skenario 9:
  await page.evaluate(() => {
    ProductForm.initCreate();
    const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
    if (radA) {
      radA.checked = true;
      radA.dispatchEvent(new Event('change', { bubbles: true }));
    }
    ProductForm.getPrimaryState().card_variant = 'A';
    ProductForm.updateProductCardLivePreview();
  });

  const checkS9 = await page.evaluate(() => {
    const cardEl = document.querySelector('#product-card-preview-container')?.querySelector('.group');
    return {
      cardStyleRadius: cardEl?.style?.borderRadius,
      inp: document.getElementById('cfg-border-radius')?.value,
      lbl: document.getElementById('lbl-border-radius')?.textContent,
      primaryState: ProductForm.getPrimaryState(),
      liveDomVal: document.getElementById('cfg-border-radius')?.value
    };
  });
  console.log('S9 check:', checkS9);
  await browser.close();
})();
