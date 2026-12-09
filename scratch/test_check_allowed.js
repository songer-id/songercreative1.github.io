const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const result = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.style.display = 'none';
    const prods = DB.getProducts();
    AdminApp.navigate('edit', prods[0].id);
    ProductForm.goToStep(2);

    const testBtn = document.getElementById('btn-preview-mode-test');
    if (testBtn) testBtn.click();

    const alertEl = document.getElementById('preview-test-mode-alert');
    return {
      alertText: alertEl ? alertEl.innerText : null,
      alertClass: alertEl ? alertEl.className : null
    };
  });

  console.log('Test Mode Alert Result:', result);
  await browser.close();
})();
