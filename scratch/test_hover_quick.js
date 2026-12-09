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

  // Step 1 Cancel Hover
  const s1CancelNormal = await page.evaluate(() => {
    const el = document.getElementById('btn-step-1-cancel');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color };
  });
  await page.hover('#btn-step-1-cancel');
  await page.waitForTimeout(300);
  const s1CancelHover = await page.evaluate(() => {
    const el = document.getElementById('btn-step-1-cancel');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color };
  });
  console.log('Step 1 Cancel Normal:', s1CancelNormal);
  console.log('Step 1 Cancel Hover: ', s1CancelHover);

  // Go to Step 2
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await page.waitForTimeout(600);

  // Step 2 Draft Hover
  const s2DraftNormal = await page.evaluate(() => {
    const el = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color };
  });
  await page.hover('#btn-save-draft');
  await page.waitForTimeout(300);
  const s2DraftHover = await page.evaluate(() => {
    const el = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.border, color: cs.color };
  });
  console.log('Step 2 Draft Normal:', s2DraftNormal);
  console.log('Step 2 Draft Hover: ', s2DraftHover);

  await browser.close();
})();
