const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  const page = await browser.newPage();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('create-product');
  });
  await page.waitForTimeout(400);

  // Setup: physical + variant A
  await page.evaluate(() => {
    const radType = document.querySelector('input[name="product_type_radio"][value="physical"]');
    if (radType) { radType.checked = true; radType.dispatchEvent(new Event('change')); }
    const radCard = document.querySelector('input[name="card_variant_radio"][value="A"]');
    if (radCard) { radCard.checked = true; radCard.dispatchEvent(new Event('change')); }
  });
  await page.waitForTimeout(400);

  const res = await page.evaluate(() => {
    const c2 = document.getElementById('card-step1-card-info');
    const matched = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.selectorText && c2.matches(rule.selectorText)) {
            matched.push({
              selector: rule.selectorText,
              cssText: rule.cssText
            });
          }
        }
      } catch (e) {}
    }
    return matched;
  });

  console.log('ALL rules details:', JSON.stringify(res, null, 2));
  await browser.close();
})();
