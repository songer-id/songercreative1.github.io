const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) {
      login.classList.add('hidden');
      login.style.display = 'none';
    }
    const prods = window.DB ? DB.getProducts() : [];
    if (prods.length > 0) {
      AdminApp.navigate('edit', prods[0].id);
    }
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
    if (window.ProductForm && window.ProductForm.setSidebarState) {
      window.ProductForm.setSidebarState(true);
    }
  });
  await page.waitForTimeout(600);

  // Switch to Test Mode
  console.log('--- Switching to Mode Uji Coba ---');
  await page.click('#btn-preview-mode-test');
  await page.waitForTimeout(400);

  // Test WhatsApp Click
  console.log('Testing WhatsApp click...');
  let toastMsg = null;
  await page.evaluate(() => {
    const origToast = window.App.showToast;
    window.App.showToast = (msg, type) => {
      window.__lastToast = { msg, type };
      origToast(msg, type);
    };
  });

  await page.click('.btn-preview-chat-wa');
  await page.waitForTimeout(300);

  const waToast = await page.evaluate(() => window.__lastToast);
  console.log('WhatsApp Toast Result:', waToast);

  // Test Keranjang Click
  console.log('Testing Keranjang click...');
  await page.click('.btn-preview-add-cart');
  await page.waitForTimeout(300);
  const cartDrawerOpen = await page.evaluate(() => {
    const drawer = document.querySelector('.mini-pdp-drawer-root');
    const cs = drawer ? window.getComputedStyle(drawer) : null;
    return drawer && !drawer.classList.contains('hidden') && cs.display !== 'none';
  });
  console.log('Cart click opened drawer?:', cartDrawerOpen);

  // Close drawer if open
  await page.evaluate(() => {
    const closeBtn = document.querySelector('.btn-close-shopee-drawer') || document.querySelector('.mini-pdp-drawer-backdrop');
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(300);

  // Test Beli Sekarang Click
  console.log('Testing Beli Sekarang click...');
  await page.click('.btn-preview-buy-now');
  await page.waitForTimeout(300);
  const buyDrawerOpen = await page.evaluate(() => {
    const drawer = document.querySelector('.mini-pdp-drawer-root');
    const cs = drawer ? window.getComputedStyle(drawer) : null;
    return drawer && !drawer.classList.contains('hidden') && cs.display !== 'none';
  });
  console.log('Buy click opened drawer?:', buyDrawerOpen);

  await browser.close();
})();
