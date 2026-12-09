const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  page.on('pageerror', err => console.log('PAGE ERROR STACK:', err.stack));
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('CONSOLE ERROR:', msg.text());
  });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    AdminApp.navigate('create-product');
    const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
    if (radC) { radC.checked = true; radC.dispatchEvent(new Event('change', { bubbles: true })); }
    const f1Inp = document.getElementById('input-card-footer-text-side');
    f1Inp.value = 'Garansi';
    f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-add-card-footer-2')?.click();
    const f2Inp = document.getElementById('input-card-footer-2-text-side');
    f2Inp.value = 'Kirim Cepat';
    f2Inp.dispatchEvent(new Event('input', { bubbles: true }));
    console.log('Triggering first erase (shift)...');
    f1Inp.value = '';
    f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
    console.log('Triggering second erase (both empty)...');
    f1Inp.value = '';
    f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await browser.close();
})();
