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

  // Set text for both
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-card-footer-text-side');
    const inp2 = document.getElementById('input-card-footer-2-text-side');
    inp1.value = 'Promo Mantap';
    inp1.dispatchEvent(new Event('input', { bubbles: true }));
    inp2.value = 'Gratis Ongkir';
    inp2.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(100);

  // Open menu 1 and click zap
  await page.evaluate(() => {
    document.getElementById('btn-footer-icon-picker-side').click();
  });
  await page.waitForTimeout(100);
  const click1 = await page.evaluate(() => {
    const btn = document.querySelector('#menu-footer-icon-picker-side .btn-footer-icon-item[data-icon-id="zap"]');
    if (btn) btn.click();
    const p = ProductForm.getPrimaryState();
    return { btnFound: Boolean(btn), f1Icon: p.footer_badge_icon };
  });
  console.log('Click 1 result:', click1);

  // Open menu 2 and click zap
  await page.evaluate(() => {
    document.getElementById('btn-footer-2-icon-picker-side').click();
  });
  await page.waitForTimeout(100);
  const click2 = await page.evaluate(() => {
    const btn = document.querySelector('#menu-footer-2-icon-picker-side .btn-footer-icon-item[data-icon-id="zap"]');
    if (btn) btn.click();
    const p = ProductForm.getPrimaryState();
    const errEl = document.getElementById('error-card-footer-2-icon-side');
    return {
      btnFound: Boolean(btn),
      f2Icon: p.footer_2_badge_icon,
      errVisible: errEl && !errEl.classList.contains('hidden'),
      errMsg: errEl ? errEl.innerText : null
    };
  });
  console.log('Click 2 result:', click2);

  await browser.close();
})();
