const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const fileUrl = 'file:///' + path.resolve('admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('add-product');
  });
  await page.waitForTimeout(500);

  const step1State = await page.evaluate(() => {
    const nameInp = document.getElementById('input-prod-name');
    const catBtns = Array.from(document.querySelectorAll('.cat-select-btn, .category-pill, [data-cat-id]'));
    return {
      nameInp: !!nameInp,
      catBtnsCount: catBtns.length,
      catBtns: catBtns.map(b => b.textContent.trim()).slice(0, 5)
    };
  });
  console.log('step1State:', step1State);

  await browser.close();
})();
