const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('add-product');
    ProductForm.initCreate();
    const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
    if (radC) {
      radC.checked = true;
      radC.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.waitForTimeout(200);

  const res = await page.evaluate(() => {
    const inp = document.getElementById('input-card-footer-text-side');
    focusAndHighlightValidationTarget(inp);
    return {
      inpExists: Boolean(inp),
      inpOffsetParent: Boolean(inp && inp.offsetParent),
      currentActive: document.activeElement ? document.activeElement.id : null
    };
  });
  console.log('Immediate focus test:', res);

  await page.waitForTimeout(300);

  const afterWait = await page.evaluate(() => {
    return {
      activeId: document.activeElement ? document.activeElement.id : null,
      activeTag: document.activeElement ? document.activeElement.tagName : null
    };
  });
  console.log('After wait focus test:', afterWait);

  await browser.close();
})();
