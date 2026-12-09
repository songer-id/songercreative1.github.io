const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

  try {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);

    await page.evaluate(() => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
      AdminApp.navigate('create-product');
    });
    await page.waitForTimeout(300);

    // Select physical & Model A
    await page.evaluate(() => {
      const prodTypeFisik = document.querySelector('input[name="product_type_radio"][value="physical"]');
      if (prodTypeFisik) {
        prodTypeFisik.checked = true;
        prodTypeFisik.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // Click Rating Manual & set 4.8
    await page.evaluate(() => {
      document.querySelector('.btn-rating-src[data-source="manual"]').click();
      const inp = document.getElementById('cfg-rating-manual-val');
      inp.value = '4.8';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(200);

    // Click Sales Manual & set 250
    await page.evaluate(() => {
      document.querySelector('.btn-sales-src[data-source="manual"]').click();
      const inp = document.getElementById('cfg-sales-manual-val');
      inp.value = '250';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(200);

    const stateManual = await page.evaluate(() => {
      const metrics = ProductForm.getPreviewMetricsConfig();
      const preview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      return {
        metrics,
        hasStar: !!preview?.querySelector('.bi-star-fill'),
        starText: preview?.querySelector('.bi-star-fill')?.parentElement?.textContent?.trim(),
        previewText: preview?.textContent.replace(/\s+/g, ' ').trim()
      };
    });
    console.log('State Manual (4.8 & 250):', stateManual);

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
