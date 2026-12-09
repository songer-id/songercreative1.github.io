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

    const result = await page.evaluate(() => {
      const legacyProd = {
        id: 'legacy-prod-1',
        name: 'Produk Legacy',
        product_type: 'physical',
        card_variant: 'A',
        price: 50000
      };
      ProductForm.loadProductForEdit(legacyProd);
      const metrics = ProductForm.getPreviewMetricsConfig();
      const preview = document.getElementById('card-live-preview-box');
      return {
        metrics,
        hasStar: !!preview?.querySelector('.bi-star-fill'),
        previewText: preview?.textContent.replace(/\s+/g, ' ').trim()
      };
    });
    console.log('Legacy product result:', result);

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
