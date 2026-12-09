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

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const checkRes = await page.evaluate(() => {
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

    return {
      canActivate: ProductForm.canActivateTestMode ? ProductForm.canActivateTestMode() : 'no fn',
      currentStep: ProductForm.getCurrentStep ? ProductForm.getCurrentStep() : null
    };
  });
  console.log('canActivate result:', checkRes);

  await browser.close();
})();
