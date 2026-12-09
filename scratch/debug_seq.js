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
  });

  // Step 4: Set auto, go to step 2
  await page.evaluate(() => {
    ProductForm.setRatingSource('auto');
    ProductForm.setSalesSource('auto');
    document.getElementById('btn-step-1-next').click();
  });
  await page.waitForTimeout(300);
  console.log('After auto click, curStep:', await page.evaluate(() => ProductForm.getCurrentStep()));

  // Back to step 1
  await page.evaluate(() => goToStep(1));
  await page.waitForTimeout(300);

  // 5.A Empty rating
  await page.evaluate(() => {
    ProductForm.setRatingSource('manual');
    const inp = document.getElementById('cfg-rating-manual-val');
    inp.value = '';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-step-1-next').click();
  });
  await page.waitForTimeout(300);
  console.log('5.A curStep:', await page.evaluate(() => ProductForm.getCurrentStep()));

  // 5.B Rating 5.5
  const res5B = await page.evaluate(() => {
    const inp = document.getElementById('cfg-rating-manual-val');
    inp.value = '5.5';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-step-1-next').click();

    const curStep = ProductForm.getCurrentStep();
    const banner = document.getElementById('form-error-banner');
    return {
      curStep,
      inpVal: inp.value,
      bannerText: banner ? banner.innerText : ''
    };
  });
  console.log('5.B result:', res5B);

  await browser.close();
})();
