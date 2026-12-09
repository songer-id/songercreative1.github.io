const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('create-product');
  });
  await page.waitForTimeout(500);

  const res = await page.evaluate(() => {
    const card2 = document.getElementById('card-step1-card-info');
    const r = document.getElementById('section-step1-card-rating');
    const s = document.getElementById('section-step1-card-sales');
    return {
      card2HtmlLength: card2 ? card2.innerHTML.length : null,
      ratingExists: !!r,
      ratingParent: r ? r.parentElement?.id : null,
      salesExists: !!s,
      salesParent: s ? s.parentElement?.id : null
    };
  });
  console.log('Result:', res);
  await browser.close();
})();
