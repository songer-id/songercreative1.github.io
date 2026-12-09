const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const fileUrl = 'file:///' + path.resolve('admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('add-product');
    const nameInp = document.getElementById('input-prod-name');
    if (nameInp) nameInp.value = 'Kaos Polos Cotton 30s';
    const catSel = document.getElementById('select-prod-category');
    if (catSel && catSel.options.length > 1) catSel.selectedIndex = 1;
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  // Fill valid single product data
  await page.evaluate(() => {
    const priceInp = document.getElementById('input-single-price');
    if (priceInp) {
      priceInp.value = '75000';
      priceInp.dispatchEvent(new Event('input', { bubbles: true }));
      priceInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const stockInp = document.getElementById('input-stock-qty');
    if (stockInp) {
      stockInp.value = '50';
      stockInp.dispatchEvent(new Event('input', { bubbles: true }));
      stockInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const maxOrderInp = document.getElementById('input-normal-max-order');
    if (maxOrderInp) {
      maxOrderInp.value = 'Tanpa Batas';
      maxOrderInp.dispatchEvent(new Event('input', { bubbles: true }));
      maxOrderInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const p = ProductForm.getPrimaryState();
    p.price = 75000;
    p.stock = 50;
    p.is_unlimited_max_order = true;
    p.max_order = 'Tanpa Batas';
    ProductForm.updateProductCardLivePreview();
  });
  await page.waitForTimeout(300);

  // Open mobile preview and activate test mode
  const testActivated = await page.evaluate(() => {
    ProductForm.openMobilePreview();
    const btn = document.getElementById('btn-preview-mode-test-mob');
    if (btn) btn.click();
    return btn ? btn.classList.contains('btn-primary-brand') : false;
  });
  console.log('Test mode activated with valid data:', testActivated);

  // Now invalidate single price
  await page.evaluate(() => {
    const priceInp = document.getElementById('input-single-price');
    if (priceInp) {
      priceInp.value = '';
      priceInp.dispatchEvent(new Event('input', { bubbles: true }));
      priceInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const p = ProductForm.getPrimaryState();
    p.price = 0;
  });

  // Click Buy Now button in mobile preview
  const buyRes = await page.evaluate(() => {
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    const buyBtn = buyBtns[buyBtns.length - 1];
    if (buyBtn) buyBtn.click();
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      alertVisible: root && !root.classList.contains('hidden'),
      title: root ? root.querySelector('h3')?.textContent.trim() : null
    };
  });
  console.log('Buy click with invalid data:', buyRes);

  // Click OK on the validation modal
  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await page.waitForTimeout(650);

  const finalDismiss = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const priceInp = document.getElementById('input-single-price');
    const hasHighlight = priceInp?.classList.contains('ring-amber-400') || !!document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      hasHighlight
    };
  });
  console.log('Final dismiss state:', finalDismiss);

  await browser.close();
})();
