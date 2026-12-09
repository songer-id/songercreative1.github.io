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
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.name = 'Produk Uji Coba Asli Songer';
    p.has_variants = false;
    p.price = 75000;
    p.cost_price = 45000;
    p.stock = 50;
    p.is_unlimited_stock = false;
    p.show_badge = false;
    p.has_custom_labels = false;
    p.is_unlimited_max_order = true;
    p.max_order = null;

    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    const mats = ProductForm.getMaterialsState();
    if (mats && mats.length > 0) {
      mats[0].name = 'Produk Standar';
      mats[0].price = 75000;
      mats[0].cost_price = 45000;
      mats[0].stock = 50;
      mats[0].is_unlimited_max_order = true;
      mats[0].max_order = null;
    }

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(800);

  // Open mobile preview & activate test mode
  await page.evaluate(() => {
    ProductForm.openMobilePreview();
  });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await page.waitForTimeout(400);

  const res = await page.evaluate(() => {
    const btnBuy = document.querySelector('#mobile-preview-sheet .btn-preview-buy-now') || document.querySelector('.btn-preview-buy-now');
    const hasBtnBuy = !!btnBuy;
    if (btnBuy) btnBuy.click();
    return {
      hasBtnBuy,
      isDrawerOpen: ProductForm.getPreviewTestState().isDrawerOpen,
      sidebarTab: ProductForm.getPreviewTestState().sidebarTab
    };
  });
  console.log('Mobile result click .btn-preview-buy-now:', res);

  await browser.close();
})();
