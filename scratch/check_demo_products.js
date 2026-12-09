const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const prodInfo = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    return prods.map(p => ({ id: p.id, name: p.name, has_variants: p.has_variants, price: p.price }));
  });
  console.log('Available demo products:', prodInfo);

  await browser.close();
})();
