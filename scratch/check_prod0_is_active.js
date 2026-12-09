const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  const prod = await page.evaluate(() => {
    const prods = window.DB ? DB.getProducts() : [];
    return prods[0];
  });
  console.log('prods[0] is_active:', prod ? prod.is_active : null);

  await browser.close();
})();
