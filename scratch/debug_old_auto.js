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

    const res = await page.evaluate(() => {
      const mockProdAuto = {
        id: 'prod-mock-auto',
        name: 'Produk Uji Lama Auto',
        product_type: 'physical',
        card_variant: 'A',
        price: 50000,
        rating_avg: 4.9,
        sales_count: 120,
        admin_card_preview_metrics: {
          rating: { source: 'auto', manual_value: null },
          sales: { source: 'auto', manual_value: null }
        }
      };
      ProductForm.loadProductForEdit(mockProdAuto);
      const cardPreview = document.getElementById('card-live-preview-box');
      const star = cardPreview?.querySelector('.bi-star-fill');
      return {
        starText: star?.parentElement?.textContent?.trim(),
        hasStar: !!star,
        allText: cardPreview?.textContent.replace(/\s+/g, ' ').trim(),
        primaryState: ProductForm.getPrimaryState ? ProductForm.getPrimaryState() : null
      };
    });
    console.log('Old Prod Auto debug:', res);

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
