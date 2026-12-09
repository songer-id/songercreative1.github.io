const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Setup ke Step 2
  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.name = 'Kemeja Formal Pria Songer Premium';
    p.has_variants = true;
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const bottomInput = await page.evaluate(() => {
    // Cari input di kartu pengiriman atau SKU (bagian bawah)
    const weightInp = document.getElementById('input-weight') || document.querySelector('#card-step2-shipping input') || document.getElementById('step2-input-sku');
    if (weightInp) {
      ProductForm.focusAndHighlightValidationTarget(weightInp);
      return {
        found: true,
        id: weightInp.id,
        tagName: weightInp.tagName
      };
    }
    return { found: false };
  });
  console.log('Bottom target selected:', bottomInput);

  await page.waitForTimeout(700);

  const metrics = await page.evaluate(() => {
    const weightInp = document.getElementById('input-weight') || document.querySelector('#card-step2-shipping input') || document.getElementById('step2-input-sku');
    const elRect = weightInp.getBoundingClientRect();
    const subnavEl = document.getElementById('step2-subnav-fixed');
    const subnavRect = subnavEl.getBoundingClientRect();
    const footerEl = document.getElementById('step2-footer-actions');
    const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;
    const vp = document.getElementById('admin-main-viewport');

    return {
      elRectTop: elRect.top,
      elRectBottom: elRect.bottom,
      subnavBottom: subnavRect.bottom,
      footerTop: footerRect ? footerRect.top : window.innerHeight,
      isFocused: document.activeElement === weightInp,
      hasHighlight: weightInp.classList.contains('ring-amber-400') || Boolean(weightInp.closest('.step2-section-card, .form-group')?.classList.contains('ring-amber-400')),
      vpScrollTop: vp.scrollTop,
      isAboveSubnav: elRect.top >= subnavRect.bottom,
      isBelowFooter: footerRect ? elRect.bottom <= footerRect.top : true
    };
  });
  console.log('Metrics for bottom input:', metrics);

  await browser.close();
})();
