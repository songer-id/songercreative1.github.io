const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const res = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    console.log('Prods count:', prods.length);
    AdminApp.navigate('edit-product', prods[0].id);

    const stepBefore = ProductForm.getCurrentStep ? ProductForm.getCurrentStep() : null;
    ProductForm.goToStep(2);
    const stepAfter = ProductForm.getCurrentStep ? ProductForm.getCurrentStep() : null;

    const s1 = document.getElementById('step-pane-1');
    const s2 = document.getElementById('step-pane-2');

    return {
      stepBefore,
      stepAfter,
      s1Hidden: s1?.classList.contains('hidden'),
      s2Hidden: s2?.classList.contains('hidden'),
      s2Display: s2 ? window.getComputedStyle(s2).display : null
    };
  });
  console.log('Step transition result:', res);

  await browser.close();
})();
