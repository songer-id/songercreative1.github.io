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
  });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    const radType = document.querySelector('input[name="product_type_radio"][value="physical"]');
    if (radType) { radType.checked = true; radType.dispatchEvent(new Event('change')); }
    const radCard = document.querySelector('input[name="card_variant_radio"][value="A"]');
    if (radCard) { radCard.checked = true; radCard.dispatchEvent(new Event('change')); }

    const state = ProductForm.getPrimaryState();
    state.name = 'Kemeja Katun Pria Lengan Panjang';
    state.images = [{ id: 'img-1', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', is_primary: true }];
    state.image_url = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff';
    const nameInp = document.getElementById('input-prod-name');
    if (nameInp) nameInp.value = state.name;

    ProductForm.setRatingSource('manual');
    ProductForm.setSalesSource('auto');
    const inp = document.getElementById('cfg-rating-manual-val');
    if (inp) { inp.value = '5.5'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
  });

  const res = await page.evaluate(() => {
    const btnNext = document.getElementById('btn-step-1-next');
    btnNext.click();
    const curStep = ProductForm.getCurrentStep();
    const banner = document.getElementById('form-error-banner');
    return {
      curStep,
      bannerHidden: banner ? banner.classList.contains('hidden') : null,
      bannerText: banner ? banner.innerText : ''
    };
  });

  console.log('5.5 rating validation result:', res);
  await browser.close();
})();
