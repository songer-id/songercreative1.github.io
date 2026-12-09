const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    document.getElementById('admin-login-screen').style.display = 'none';
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    if (prods.length > 0) AdminApp.navigate('edit', prods[0].id);
  });
  await page.waitForTimeout(800);

  // Fill input-custom-label-1 so Step 1 validation passes
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await page.waitForTimeout(300);

  console.log('Clicking #btn-step-1-next...');
  await page.click('#btn-step-1-next');
  await page.waitForTimeout(800);

  const step2Active = await page.evaluate(() => {
    const p2 = document.getElementById('step-pane-2');
    return p2 && !p2.classList.contains('hidden');
  });
  console.log('Is Step 2 Active after click:', step2Active);

  console.log('Clicking #btn-step-2-prev...');
  await page.click('#btn-step-2-prev');
  await page.waitForTimeout(800);

  const step1Active = await page.evaluate(() => {
    const p1 = document.getElementById('step-pane-1');
    return p1 && !p1.classList.contains('hidden');
  });
  console.log('Is Step 1 Active after back click:', step1Active);

  await browser.close();
})();
