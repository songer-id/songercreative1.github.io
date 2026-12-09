const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) {
      login.classList.add('hidden');
      login.style.display = 'none';
    }
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);
    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    if (window.ProductForm && ProductForm.openMobilePreview) {
      ProductForm.openMobilePreview();
    }
  });
  await page.waitForTimeout(400);

  const r = await page.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test-mob');
    if (btn) btn.click();
    const root = document.getElementById('preview-scoped-modal-root-mob');
    const box = root ? root.querySelector('.animate-modal-pop') : null;
    const rect = box ? box.getBoundingClientRect() : null;
    return {
      top: rect ? rect.top : null,
      bottom: rect ? rect.bottom : null,
      height: rect ? rect.height : null,
      windowHeight: window.innerHeight,
      rootTop: root ? root.getBoundingClientRect().top : null,
      rootBottom: root ? root.getBoundingClientRect().bottom : null
    };
  });
  console.log('Mobile 375 rect:', JSON.stringify(r, null, 2));
  await browser.close();
})();
