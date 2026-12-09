const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  const page = await browser.newPage();
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('create-product');
    const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
    if (radC) { radC.checked = true; radC.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await page.waitForTimeout(400);

  const res = await page.evaluate(() => {
    const menu = document.getElementById('menu-footer-icon-picker-side');
    return {
      innerHTML: menu ? menu.innerHTML.slice(0, 300) : 'null',
      innerText: menu ? menu.innerText : 'null',
      textContent: menu ? menu.textContent : 'null'
    };
  });
  console.log('Result:', JSON.stringify(res, null, 2));
  await browser.close();
})();
