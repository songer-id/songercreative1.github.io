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
    document.getElementById('admin-app').classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit', prods[0].id);
  });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await page.waitForTimeout(600);

  const before = await page.evaluate(() => {
    const el = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color, rect: el.getBoundingClientRect() };
  });
  console.log('Before hover:', before);

  await page.hover('#btn-save-draft');
  await page.waitForTimeout(300);

  const after = await page.evaluate(() => {
    const el = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color, rect: el.getBoundingClientRect() };
  });
  console.log('After hover:', after);

  // Check matching rules via CDP or simulated hover
  const matches = await page.evaluate(() => {
    const el = document.getElementById('btn-save-draft');
    const isHover = el.matches(':hover');
    return { isHover };
  });
  console.log('Matches:', matches);

  await browser.close();
})();
