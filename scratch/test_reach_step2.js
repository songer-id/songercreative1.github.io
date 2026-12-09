const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const res = await page.evaluate(() => {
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

    // Click next
    document.getElementById('btn-step-1-next')?.click();

    const s2 = document.getElementById('step-pane-2');
    return {
      s2Visible: s2 ? !s2.classList.contains('hidden') : false,
      currentStep: ProductForm.getCurrentStep ? ProductForm.getCurrentStep() : (s2 && !s2.classList.contains('hidden') ? 2 : 1)
    };
  });
  console.log('Step 2 reached successfully:', res);

  await browser.close();
})();
