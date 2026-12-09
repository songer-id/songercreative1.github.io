const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const errors = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    // Let's inspect primaryState
    const ps = ProductForm.getPrimaryState ? ProductForm.getPrimaryState() : null;

    // Call btnStep1Next
    document.getElementById('btn-step-1-next')?.click();

    // Check banner
    const banner = document.getElementById('wizard-error-banner');
    return {
      ps,
      bannerText: banner ? banner.textContent.trim() : null
    };
  });
  console.log('Errors when clicking next:', errors);

  await browser.close();
})();
