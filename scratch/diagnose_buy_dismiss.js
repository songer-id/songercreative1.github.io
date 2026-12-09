const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.has_variants = false;
    p.has_custom_dimension = false;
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

  await page.evaluate(() => {
    ProductForm.openMobilePreview();
    const btn = document.getElementById('btn-preview-mode-test-mob');
    if (btn) btn.click();
  });
  await page.waitForTimeout(400);

  // Invalidate single price
  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.price = 0;
    const inp = document.getElementById('input-single-price');
    if (inp) inp.value = '';
  });

  // Click Buy Now
  await page.evaluate(() => {
    // Find buy now button
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    console.log('buyBtns count:', buyBtns.length);
    buyBtns[buyBtns.length - 1].click(); // click mobile one or last one
  });
  await page.waitForTimeout(300);

  const diag = await page.evaluate(() => {
    const rootMob = document.getElementById('preview-scoped-modal-root-mob');
    const rootDesk = document.getElementById('preview-scoped-modal-root');
    const sheet = document.getElementById('mobile-preview-sheet');
    const okBtnMob = rootMob ? rootMob.querySelector('.btn-confirm-validation-ok') : null;
    const okBtnDesk = rootDesk ? rootDesk.querySelector('.btn-confirm-validation-ok') : null;

    return {
      rootMobVisible: rootMob && !rootMob.classList.contains('hidden'),
      rootDeskVisible: rootDesk && !rootDesk.classList.contains('hidden'),
      sheetClasses: sheet ? sheet.className : '',
      okBtnMobExists: !!okBtnMob,
      okBtnDeskExists: !!okBtnDesk
    };
  });
  console.log('Diag after buy click:', diag);

  // Click OK on whichever is visible
  const okClickDiag = await page.evaluate(() => {
    const rootMob = document.getElementById('preview-scoped-modal-root-mob');
    const okBtn = rootMob ? rootMob.querySelector('.btn-confirm-validation-ok') : null;
    if (okBtn) {
      okBtn.click();
      return 'clicked okBtnMob';
    }
    return 'okBtnMob not found';
  });
  console.log('okClickDiag:', okClickDiag);

  await page.waitForTimeout(650);

  const finalDiag = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    return {
      sheetClasses: sheet ? sheet.className : '',
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true
    };
  });
  console.log('finalDiag:', finalDiag);

  await browser.close();
})();
