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

    // S1
    for (const vCode of ['A', 'B', 'C']) {
      const rad = document.querySelector(`input[name="card_variant_radio"][value="${vCode}"]`);
      if (rad) {
        rad.checked = true;
        rad.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = vCode;
      ProductForm.updateProductCardLivePreview();
    }

    // S2
    ProductForm.setPreviewStep1Tab('design');
    ProductForm.selectCardPresetOption('border-radius', 4);

    // S3
    const ps = ProductForm.getPrimaryState();
    ps.name = 'Produk Uji Radius 4px';
    ps.product_type = 'physical';
    ps.category_id = DB.getCategories()[0]?.id || 'cat-1';
    ProductForm.handleSaveCardDesign();
    const created = DB.createProduct({ ...ps, card_config: ps.card_config });
    const savedProdId = created.id;

    // Reload in S3
    ProductForm.initCreate();
    ProductForm.initEdit(savedProdId);
    ProductForm.updateProductCardLivePreview();

    // S4
    for (const testRad of [0, 8, 16, 24]) {
      ProductForm.selectCardPresetOption('border-radius', testRad);
    }

    // S5
    const old16 = DB.createProduct({ name: 'Old 16', product_type: 'physical', category_id: 'cat-1', card_variant: 'A', card_config: { border_radius: '16px' } });
    ProductForm.initCreate();
    ProductForm.initEdit(old16.id);

    // S6
    const oldNo = DB.createProduct({ name: 'Old No', product_type: 'physical', category_id: 'cat-1', card_variant: 'B', card_config: null });
    ProductForm.initCreate();
    ProductForm.initEdit(oldNo.id);

    // S7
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

    // S8
    ProductForm.selectCardPresetOption('border-radius', 8);
  });

  const stateBeforeS9 = await page.evaluate(() => {
    return {
      cardConfig: ProductForm.getPrimaryState()?.card_config,
      useDefault: ProductForm.getPrimaryState()?.use_default_card_design,
      inp: document.getElementById('cfg-border-radius')?.value,
      lbl: document.getElementById('lbl-border-radius')?.textContent
    };
  });
  console.log('State before S9:', stateBeforeS9);

  // Now S9:
  await page.evaluate(() => {
    ProductForm.resetDraft();
    const radA = document.querySelector(`input[name="card_variant_radio"][value="A"]`);
    if (radA) {
      radA.checked = true;
      radA.dispatchEvent(new Event('change', { bubbles: true }));
    }
    ProductForm.getPrimaryState().card_variant = 'A';
    ProductForm.updateProductCardLivePreview();
  });

  const stateInS9 = await page.evaluate(() => {
    const cardEl = document.querySelector('#product-card-preview-container')?.querySelector('.group');
    return {
      styleRadius: cardEl?.style?.borderRadius,
      cardConfig: ProductForm.getPrimaryState()?.card_config,
      useDefault: ProductForm.getPrimaryState()?.use_default_card_design,
      inp: document.getElementById('cfg-border-radius')?.value,
      lbl: document.getElementById('lbl-border-radius')?.textContent
    };
  });
  console.log('State in S9:', stateInS9);

  await browser.close();
})();
