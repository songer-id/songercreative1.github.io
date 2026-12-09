const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // 1. Setup admin app and demo product
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  // 2. Di Step 2: Konfigurasi produk valid tanpa variasi
  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.has_variants = false;
    p.has_custom_dimension = false;
    p.is_custom_dimension = false;
    p.enable_custom_dimension = false;
    p.price = 50000;
    p.stock = 100;
    p.is_unlimited_stock = false;
    p.max_order = 10;
    p.max_order_type = 'per_order';
    p.max_order_qty = 10;

    const singlePriceInp = document.getElementById('input-single-price');
    if (singlePriceInp) singlePriceInp.value = '50000';
    const stockInp = document.getElementById('input-stock-qty');
    if (stockInp) stockInp.value = '100';

    ProductForm.updateProductCardLivePreview();
  });
  await page.waitForTimeout(300);

  // 3. Buka preview mobile dan aktifkan Uji Coba
  await page.evaluate(() => {
    ProductForm.openMobilePreview();
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await page.waitForTimeout(400);

  const testStatus = await page.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test-mob');
    const isTest = btn ? btn.classList.contains('btn-primary-brand') : false;
    const buyBtn = document.querySelector('.btn-preview-buy-now');
    const addCartBtn = document.querySelector('.btn-preview-add-cart');
    return {
      isTestActive: isTest,
      buyBtnExists: !!buyBtn,
      buyBtnClickable: buyBtn ? !buyBtn.classList.contains('pointer-events-none') : false,
      addCartBtnExists: !!addCartBtn
    };
  });
  console.log('Test mode status:', testStatus);

  // 4. Ubah data menjadi tidak valid: hapus harga
  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.price = 0;
    const singlePriceInp = document.getElementById('input-single-price');
    if (singlePriceInp) singlePriceInp.value = '';
  });

  // 5. Klik Beli Sekarang saat data tidak valid
  const buyClickRes = await page.evaluate(() => {
    const buyBtn = document.querySelector('.btn-preview-buy-now');
    if (buyBtn) buyBtn.click();

    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      isAlertVisible: root && !root.classList.contains('hidden'),
      alertTitle: root?.querySelector('h3')?.textContent.trim()
    };
  });
  console.log('Buy click with invalid data:', buyClickRes);

  // 6. Klik OK pada alert
  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await page.waitForTimeout(650);

  const afterDismiss = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      bodyScrollRestored: !document.body.classList.contains('overflow-hidden'),
      hasHighlightRing: !!highlightedEl,
      highlightedElId: highlightedEl ? highlightedEl.id : null
    };
  });
  console.log('After OK dismiss result:', afterDismiss);

  await browser.close();
})();
