const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const clicks = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.style.display = 'none';
    const prods = DB.getProducts();
    AdminApp.navigate('edit', prods[0].id);
    ProductForm.goToStep(2);
    ProductForm.setSidebarState(true);

    const testBtn = document.getElementById('btn-preview-mode-test');
    if (testBtn) testBtn.click();

    // Check if test mode is active
    const waBtn = document.querySelector('.btn-preview-chat-wa');
    const cartBtn = document.querySelector('.btn-preview-add-cart');
    const buyBtn = document.querySelector('.btn-preview-buy-now');

    const beforeClickWa = document.getElementById('preview-scoped-modal-root')?.innerHTML;

    if (waBtn) waBtn.click();
    const afterClickWaModal = document.getElementById('preview-scoped-modal-root')?.innerHTML;

    if (cartBtn) cartBtn.click();
    const afterCartDrawer = document.querySelector('.mini-pdp-drawer-root')?.className;

    if (buyBtn) buyBtn.click();
    const afterBuyDrawer = document.querySelector('.mini-pdp-drawer-root')?.className;

    return {
      waBtnExists: Boolean(waBtn),
      cartBtnExists: Boolean(cartBtn),
      buyBtnExists: Boolean(buyBtn),
      hasWaModal: afterClickWaModal && afterClickWaModal.length > 50,
      afterCartDrawer,
      afterBuyDrawer
    };
  });

  console.log('CLICKS DIAGNOSTIC:', JSON.stringify(clicks, null, 2));
  await browser.close();
})();
