const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Setup Admin App & Navigasi ke Edit Product sebagai Single Product
  const res = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    // Turn off variants
    const p = ProductForm.getPrimaryState();
    p.has_variants = false;
    const varToggle = document.getElementById('toggle-enable-variants');
    if (varToggle) {
      varToggle.checked = false;
      varToggle.dispatchEvent(new Event('change', { bubbles: true }));
    }

    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    // Navigate to step 2
    document.getElementById('btn-step-1-next')?.click();

    return {
      hasSinglePrice: !!document.getElementById('input-single-price'),
      hasStockQty: !!document.getElementById('input-stock-qty')
    };
  });
  console.log('Single product Step 2 elements:', res);

  await browser.close();
})();
