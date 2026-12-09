const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const regPage = await context.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await regPage.goto(fileUrl, { waitUntil: 'load' });
  await regPage.waitForTimeout(600);

  // Setup admin app dan load demo product
  await regPage.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await regPage.waitForTimeout(600);

  const activateTestModeWithValidData = async () => {
    await regPage.evaluate(() => {
      const mats = ProductForm.getMaterialsState();
      mats.forEach(m => {
        m.stock = 100;
        m.max_order = 10;
        m.price = 20000;
      });
      const fins = ProductForm.getFinishingsState();
      if (fins.main) fins.main.forEach(f => { f.stock = 100; });
      if (fins.extra_1) fins.extra_1.forEach(f => { f.stock = 100; });

      document.querySelectorAll('.variation-option-row input[data-field="stock"]').forEach(inp => {
        inp.value = '100';
      });

      ProductForm.openMobilePreview();
      document.getElementById('btn-preview-mode-test-mob')?.click();
    });
    await regPage.waitForTimeout(400);
  };

  // Regresi 1
  await activateTestModeWithValidData();
  await regPage.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    buyBtns[buyBtns.length - 1].click();
  });
  await regPage.waitForTimeout(300);
  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await regPage.waitForTimeout(650);

  // Now Regresi 2
  await activateTestModeWithValidData();
  await regPage.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
    const cartBtns = Array.from(document.querySelectorAll('.btn-preview-add-cart'));
    cartBtns[cartBtns.length - 1].click();
  });
  await regPage.waitForTimeout(300);

  const reg2Modal = await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      alertVisible: root && !root.classList.contains('hidden'),
      hasOkBtn: !!root?.querySelector('.btn-confirm-validation-ok')
    };
  });
  console.log('Reg2 modal before OK:', reg2Modal);

  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await regPage.waitForTimeout(650);

  const reg2After = await regPage.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const highlightedEl = document.querySelector('.ring-amber-400');
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    const scrollBox = priceInp?.closest('.variation-option-row');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      hasHighlightRing: !!highlightedEl,
      highlightedElTag: highlightedEl ? highlightedEl.tagName : null,
      scrollBoxClasses: scrollBox ? scrollBox.className : null
    };
  });
  console.log('Reg2 after OK:', reg2After);

  await browser.close();
})();
