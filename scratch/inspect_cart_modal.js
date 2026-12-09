const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const checkRes = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();

    // Check canActivateTestMode initially
    const c1 = ProductForm.canActivateTestMode ? ProductForm.canActivateTestMode() : null;

    // Trigger cart button
    const cartBtn = document.querySelector('.btn-preview-add-cart');
    if (cartBtn) cartBtn.click();

    const root = document.getElementById('preview-scoped-modal-root');
    const isVisible = root && !root.classList.contains('hidden');
    const title = root ? root.querySelector('h3')?.textContent.trim() : null;
    const desc = root ? root.querySelector('p.text-slate-500')?.textContent.trim() : null;

    return {
      c1,
      isVisible,
      title,
      desc
    };
  });
  console.log('Cart click on edit product:', checkRes);

  await browser.close();
})();
