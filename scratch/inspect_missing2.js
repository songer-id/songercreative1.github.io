const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const missing = await page.evaluate(() => {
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

    // Click Uji Coba in Step 2
    document.getElementById('btn-preview-mode-test')?.click();

    const rootDesk = document.getElementById('preview-scoped-modal-root');
    const items = Array.from(rootDesk.querySelectorAll('ul li')).map(li => li.textContent.trim());
    return {
      title: rootDesk.querySelector('h3')?.textContent.trim(),
      items
    };
  });
  console.log('Validation alert text on prods[0]:', missing);

  await browser.close();
})();
