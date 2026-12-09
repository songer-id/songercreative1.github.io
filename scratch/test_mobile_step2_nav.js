const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const res = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const btnNext = document.getElementById('btn-step-1-next');
    return {
      hasBtnNext: !!btnNext,
      currentStep: window.ProductForm ? ProductForm.getCurrentStep ? ProductForm.getCurrentStep() : null : null,
      p1Hidden: document.getElementById('step-pane-1')?.classList.contains('hidden'),
      p2Hidden: document.getElementById('step-pane-2')?.classList.contains('hidden'),
      subnav: !!document.getElementById('step2-subnav-fixed')
    };
  });
  console.log('Mobile before next click:', res);

  await page.evaluate(() => {
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const afterNext = await page.evaluate(() => {
    return {
      p1Hidden: document.getElementById('step-pane-1')?.classList.contains('hidden'),
      p2Hidden: document.getElementById('step-pane-2')?.classList.contains('hidden'),
      subnav: !!document.getElementById('step2-subnav-fixed'),
      errors: Array.from(document.querySelectorAll('.field-error-msg:not(.hidden)')).map(el => el.textContent.trim())
    };
  });
  console.log('Mobile after next click:', afterNext);

  await browser.close();
})();
