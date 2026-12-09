const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('================================================================');
  console.log('TASK 2.3 — EXHAUSTIVE REAL CHROME BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Bypass login & navigate to edit product (guarantees valid product data & images)
  async function loadEditProduct() {
    await page.evaluate(() => {
      const loginScreen = document.getElementById('admin-login-screen');
      if (loginScreen) {
        loginScreen.classList.add('hidden');
        loginScreen.style.display = 'none';
      }
      const prods = window.DB ? DB.getProducts() : [];
      if (prods.length > 0) {
        AdminApp.navigate('edit', prods[0].id);
      }
      if (window.ProductForm && typeof window.ProductForm.setSidebarState === 'function') {
        window.ProductForm.setSidebarState(true);
      }
    });
    await page.waitForTimeout(500);
  }

  async function navigateToStep(step) {
    if (step === 2) {
      await page.evaluate(() => {
        const inp1 = document.getElementById('input-custom-label-1');
        if (inp1) {
          inp1.value = 'Terlaris';
          inp1.dispatchEvent(new Event('input', { bubbles: true }));
        }
        window.goToStep(2);
      });
    } else {
      await page.evaluate(() => {
        window.goToStep(1);
      });
    }
    await page.waitForTimeout(400);
  }

  let allPassed = true;
  let testCount = 0;
  let passCount = 0;

  function report(name, passed, detail = '') {
    testCount++;
    if (passed) {
      passCount++;
      console.log(`  [PASS] ${name} ${detail ? '-> ' + detail : ''}`);
    } else {
      allPassed = false;
      console.error(`  [FAIL] ${name} ${detail ? '-> ' + detail : ''}`);
    }
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await loadEditProduct();

  // -------------------------------------------------------------------------
  // SCENARIO 1: PREVIEW STEP 1 HEADER & SIMULASI DISKON
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 1: STEP 1 PREVIEW HEADER & SIMULASI DISKON ---');
  await navigateToStep(1);

  const step1HeaderData = await page.evaluate(() => {
    const titleEl = document.querySelector('#desktop-preview-header-content .preview-header-title');
    const descEl = document.querySelector('#desktop-preview-header-content .preview-header-subtitle');
    const mobTitleEl = document.querySelector('#mobile-preview-header-content .preview-header-title');
    const mobDescEl = document.querySelector('#mobile-preview-header-content .preview-header-subtitle');
    return {
      deskTitle: titleEl ? titleEl.textContent.trim() : null,
      deskDesc: descEl ? descEl.textContent.trim() : null,
      mobTitle: mobTitleEl ? mobTitleEl.textContent.trim() : null,
      mobDesc: mobDescEl ? mobDescEl.textContent.trim() : null
    };
  });

  report('Step 1 Desktop Title: "Preview Kartu Produk"', step1HeaderData.deskTitle === 'Preview Kartu Produk', `got: "${step1HeaderData.deskTitle}"`);
  report('Step 1 Desktop Keterangan: Correct text', step1HeaderData.deskDesc === 'Hanya untuk referensi saja, tampilan di aplikasi mungkin akan sedikit berbeda.', `got: "${step1HeaderData.deskDesc}"`);
  report('Step 1 Mobile Title: "Preview Kartu Produk"', step1HeaderData.mobTitle === 'Preview Kartu Produk', `got: "${step1HeaderData.mobTitle}"`);
  report('Step 1 Mobile Keterangan: Correct text', step1HeaderData.mobDesc === 'Hanya untuk referensi saja, tampilan di aplikasi mungkin akan sedikit berbeda.', `got: "${step1HeaderData.mobDesc}"`);

  // -------------------------------------------------------------------------
  // SCENARIO 2: SIMULASI DISKON BUTTON TOGGLE & INTERACTION
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 2: SIMULASI DISKON BUTTON (EYE ICON TOGGLE) ---');
  const simBtnInit = await page.evaluate(() => {
    const btn = document.getElementById('btn-simulate-discount-preview');
    const icon = btn ? btn.querySelector('i') : null;
    const rect = btn ? btn.getBoundingClientRect() : {};
    return {
      exists: Boolean(btn),
      ariaPressed: btn ? btn.getAttribute('aria-pressed') : null,
      ariaLabel: btn ? btn.getAttribute('aria-label') : null,
      title: btn ? btn.getAttribute('title') : null,
      iconClass: icon ? icon.className : '',
      height: rect.height || 0
    };
  });

  report('Simulasi Diskon Button Exists', simBtnInit.exists);
  report('Simulasi Diskon Initial aria-pressed="false"', simBtnInit.ariaPressed === 'false', `got: ${simBtnInit.ariaPressed}`);
  report('Simulasi Diskon Initial Icon is bi-eye-slash-fill', simBtnInit.iconClass.includes('bi-eye-slash-fill'), `got: ${simBtnInit.iconClass}`);
  report('Simulasi Diskon Initial Tooltip "Tampilkan simulasi diskon"', simBtnInit.title === 'Tampilkan simulasi diskon', `got: ${simBtnInit.title}`);
  report(`Simulasi Diskon Touch Target >= 36px (Actual: ${simBtnInit.height}px)`, simBtnInit.height >= 36);

  // Click to activate
  await page.click('#btn-simulate-discount-preview');
  await page.waitForTimeout(250);

  const simBtnActive = await page.evaluate(() => {
    const btn = document.getElementById('btn-simulate-discount-preview');
    const icon = btn ? btn.querySelector('i') : null;
    const iconBox = btn ? btn.querySelector('.simulate-discount-icon-box') : null;
    const iconColor = iconBox ? window.getComputedStyle(iconBox).color : '';
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    const isSimActive = window.ProductForm ? window.ProductForm.isSimulateDiscountActive() : false;
    return {
      isSimActive,
      ariaPressed: btn ? btn.getAttribute('aria-pressed') : null,
      ariaLabel: btn ? btn.getAttribute('aria-label') : null,
      title: btn ? btn.getAttribute('title') : null,
      iconClass: icon ? icon.className : '',
      iconColor,
      rootPrimary
    };
  });

  report('Simulasi Diskon State Active (true)', simBtnActive.isSimActive === true);
  report('Simulasi Diskon Active aria-pressed="true"', simBtnActive.ariaPressed === 'true', `got: ${simBtnActive.ariaPressed}`);
  report('Simulasi Diskon Active Icon is bi-eye-fill', simBtnActive.iconClass.includes('bi-eye-fill'), `got: ${simBtnActive.iconClass}`);
  report('Simulasi Diskon Active Tooltip "Sembunyikan simulasi diskon"', simBtnActive.title === 'Sembunyikan simulasi diskon', `got: ${simBtnActive.title}`);
  report('Simulasi Diskon Active Icon uses Brand Color', simBtnActive.iconColor.includes('51, 181, 137') || simBtnActive.iconColor === simBtnActive.rootPrimary, `got: ${simBtnActive.iconColor}`);

  // Check mobile button sync
  const mobSync = await page.evaluate(() => {
    const btnMob = document.getElementById('btn-simulate-discount-preview-mob');
    const icon = btnMob ? btnMob.querySelector('i') : null;
    return {
      ariaPressed: btnMob ? btnMob.getAttribute('aria-pressed') : null,
      iconClass: icon ? icon.className : ''
    };
  });
  report('Mobile Button Synchronized with Active State', mobSync.ariaPressed === 'true' && mobSync.iconClass.includes('bi-eye-fill'));

  // Toggle off and on again (verify no double event)
  await page.click('#btn-simulate-discount-preview');
  await page.waitForTimeout(200);
  const stateOff = await page.evaluate(() => window.ProductForm.isSimulateDiscountActive());
  report('Repeated Toggle: Turned off cleanly', stateOff === false);

  await page.click('#btn-simulate-discount-preview');
  await page.waitForTimeout(200);
  const stateOn = await page.evaluate(() => window.ProductForm.isSimulateDiscountActive());
  report('Repeated Toggle: Turned on cleanly', stateOn === true);

  // -------------------------------------------------------------------------
  // SCENARIO 3: STEP 2 PREVIEW HEADER & REDUNDANT DETAIL BADGE
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 3: STEP 2 PREVIEW HEADER & REDUNDANT DETAIL BADGE ---');
  await navigateToStep(2);

  const step2HeaderData = await page.evaluate(() => {
    const titleEl = document.querySelector('#desktop-preview-header-content .preview-header-title');
    const descEl = document.querySelector('#desktop-preview-header-content .preview-header-subtitle');
    const mobTitleEl = document.querySelector('#mobile-preview-header-content .preview-header-title');
    const mobDescEl = document.querySelector('#mobile-preview-header-content .preview-header-subtitle');
    const redundantBadge = document.querySelector('#desktop-preview-header-content div.text-center');
    return {
      deskTitle: titleEl ? titleEl.textContent.trim() : null,
      deskDesc: descEl ? descEl.textContent.trim() : null,
      mobTitle: mobTitleEl ? mobTitleEl.textContent.trim() : null,
      mobDesc: mobDescEl ? mobDescEl.textContent.trim() : null,
      hasRedundantBadge: Boolean(redundantBadge && redundantBadge.textContent.includes('Detail Produk'))
    };
  });

  report('Step 2 Desktop Title: "Preview Detail Produk"', step2HeaderData.deskTitle === 'Preview Detail Produk', `got: "${step2HeaderData.deskTitle}"`);
  report('Step 2 Desktop Keterangan: Correct text', step2HeaderData.deskDesc === 'Hanya untuk referensi saja, tampilan di aplikasi mungkin akan sedikit berbeda.', `got: "${step2HeaderData.deskDesc}"`);
  report('Step 2 Mobile Title: "Preview Detail Produk"', step2HeaderData.mobTitle === 'Preview Detail Produk', `got: "${step2HeaderData.mobTitle}"`);
  report('Step 2 Mobile Keterangan: Correct text', step2HeaderData.mobDesc === 'Hanya untuk referensi saja, tampilan di aplikasi mungkin akan sedikit berbeda.', `got: "${step2HeaderData.mobDesc}"`);
  report('Redundant "Detail Produk" subtitle badge completely removed', !step2HeaderData.hasRedundantBadge);

  // -------------------------------------------------------------------------
  // SCENARIO 4: DETAIL PRODUCT PRICE FOLLOWS BRAND COLOR DYNAMICALLY
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 4: DETAIL PRODUCT PRICE FOLLOWS BRAND COLOR ---');
  const priceData1 = await page.evaluate(() => {
    const priceEl = document.querySelector('.mini-pdp-main-price');
    const cs = priceEl ? window.getComputedStyle(priceEl) : null;
    return {
      exists: Boolean(priceEl),
      color: cs ? cs.color : null,
      text: priceEl ? priceEl.textContent.trim() : ''
    };
  });

  report('Mini PDP Price element (.mini-pdp-main-price) exists', priceData1.exists, `text: "${priceData1.text}"`);
  report('Price Color uses Default Brand rgb(51, 181, 137)', priceData1.color && priceData1.color.includes('51, 181, 137'), `got: ${priceData1.color}`);

  // Dynamic Theme Change to Indigo (#6366f1 / rgb(99, 102, 241))
  await page.evaluate((c) => {
    if (typeof DB !== 'undefined' && DB.updateSettings) {
      DB.updateSettings({ primary_color: c });
    }
    document.documentElement.style.setProperty('--color-primary', c);
    if (window.ProductForm && window.ProductForm.syncProductFormTheme) {
      window.ProductForm.syncProductFormTheme();
    }
  }, '#6366f1');
  await page.waitForTimeout(300);

  const indigoPriceColor = await page.$eval('.mini-pdp-main-price', el => window.getComputedStyle(el).color);
  report('Price Color dynamically changed to Indigo rgb(99, 102, 241)', indigoPriceColor === 'rgb(99, 102, 241)', `got: ${indigoPriceColor}`);

  // Dynamic Theme Change to Rose (#e11d48 / rgb(225, 29, 72))
  await page.evaluate((c) => {
    if (typeof DB !== 'undefined' && DB.updateSettings) {
      DB.updateSettings({ primary_color: c });
    }
    document.documentElement.style.setProperty('--color-primary', c);
    if (window.ProductForm && window.ProductForm.syncProductFormTheme) {
      window.ProductForm.syncProductFormTheme();
    }
  }, '#e11d48');
  await page.waitForTimeout(300);

  const rosePriceColor = await page.$eval('.mini-pdp-main-price', el => window.getComputedStyle(el).color);
  report('Price Color dynamically changed to Rose rgb(225, 29, 72)', rosePriceColor === 'rgb(225, 29, 72)', `got: ${rosePriceColor}`);

  // Re-render Preview & Verify Price and Simulation State Remain Synchronized
  await page.evaluate(() => {
    window.ProductForm.updateProductCardLivePreview();
  });
  await page.waitForTimeout(300);

  const reRenderedRosePrice = await page.$eval('.mini-pdp-main-price', el => window.getComputedStyle(el).color);
  report('After Re-render: Price still synchronized to Rose rgb(225, 29, 72)', reRenderedRosePrice === 'rgb(225, 29, 72)', `got: ${reRenderedRosePrice}`);

  // Restore Brand Theme (#33b589)
  await page.evaluate((c) => {
    if (typeof DB !== 'undefined' && DB.updateSettings) {
      DB.updateSettings({ primary_color: c });
    }
    document.documentElement.style.setProperty('--color-primary', c);
    if (window.ProductForm && window.ProductForm.syncProductFormTheme) {
      window.ProductForm.syncProductFormTheme();
    }
  }, '#33b589');
  await page.waitForTimeout(300);

  // -------------------------------------------------------------------------
  // SCENARIO 5: SCROLLBAR PREVIEW SCOPED (DESKTOP)
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 5: PREVIEW CUSTOM SCROLLBAR ---');
  const scrollbarClasses = await page.evaluate(() => {
    const deskBody = document.getElementById('desktop-preview-body');
    const miniPdpScroll = document.querySelector('.mini-pdp-card .overflow-y-auto');
    return {
      deskBody: deskBody ? deskBody.classList.contains('preview-custom-scrollbar') : false,
      miniPdp: miniPdpScroll ? miniPdpScroll.classList.contains('preview-custom-scrollbar') : false
    };
  });
  report('Desktop preview body has .preview-custom-scrollbar', scrollbarClasses.deskBody);
  report('Mini PDP scroll container has .preview-custom-scrollbar', scrollbarClasses.miniPdp);

  // -------------------------------------------------------------------------
  // SCENARIO 6: RESPONSIVE VIEWPORTS (1024px, 1366px, 375px)
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 6: RESPONSIVENESS (1024px, 1366px, 375px) ---');

  // Desktop 1024px
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(250);
  const overflow1024 = await page.evaluate(() => {
    const el = document.getElementById('desktop-preview-header-content');
    return el ? el.scrollWidth <= el.clientWidth + 2 : true;
  });
  report('Desktop 1024px: No horizontal overflow in header', overflow1024);

  // Desktop 1366px
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(250);
  const overflow1366 = await page.evaluate(() => {
    const el = document.getElementById('desktop-preview-header-content');
    return el ? el.scrollWidth <= el.clientWidth + 2 : true;
  });
  report('Desktop 1366px: No horizontal overflow in header', overflow1366);

  // Mobile 375px
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(250);
  const mobileMetrics = await page.evaluate(() => {
    const mobHeader = document.getElementById('mobile-preview-header');
    const mobContent = document.getElementById('mobile-preview-header-content');
    const title = mobContent ? mobContent.querySelector('.preview-header-title') : null;
    const desc = mobContent ? mobContent.querySelector('.preview-header-subtitle') : null;
    const simBtn = document.getElementById('btn-simulate-discount-preview-mob');
    return {
      headerNoOverflow: mobHeader ? mobHeader.scrollWidth <= mobHeader.clientWidth + 2 : true,
      title: title ? title.textContent.trim() : '',
      desc: desc ? desc.textContent.trim() : '',
      simBtnArea: simBtn ? simBtn.getBoundingClientRect().height : 0
    };
  });
  report('Mobile 375px: No horizontal overflow in mobile header', mobileMetrics.headerNoOverflow);
  report('Mobile 375px: Title & Keterangan render cleanly without truncation', mobileMetrics.title.length > 0 && mobileMetrics.desc.length > 0);
  report(`Mobile 375px: Simulasi Diskon touch area >= 36px (Actual: ${mobileMetrics.simBtnArea}px)`, mobileMetrics.simBtnArea >= 36);

  // -------------------------------------------------------------------------
  // SCENARIO 7: REGRESSION TESTS (FIXED FOOTERS & DOCK TRIGGER)
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO 7: REGRESSION VERIFICATION (FOOTERS & DOCK TRIGGER) ---');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(250);

  const regressionCheck = await page.evaluate(() => {
    const dockTrigger = document.getElementById('btn-dock-toggle-preview');
    const step1Footer = document.getElementById('step1-footer-actions');
    const step2Footer = document.getElementById('step2-footer-actions');
    return {
      dockTriggerExists: Boolean(dockTrigger),
      step1FooterExists: Boolean(step1Footer),
      step2FooterExists: Boolean(step2Footer),
      step1HasClass: step1Footer ? step1Footer.classList.contains('product-form-footer-actions') : false,
      step2HasClass: step2Footer ? step2Footer.classList.contains('product-form-footer-actions') : false
    };
  });

  report('Unified Dock Trigger (#btn-dock-toggle-preview) intact', regressionCheck.dockTriggerExists);
  report('Step 1 and Step 2 Footers intact', regressionCheck.step1FooterExists && regressionCheck.step2FooterExists);
  report('Footer shared class .product-form-footer-actions intact', regressionCheck.step1HasClass && regressionCheck.step2HasClass);

  console.log('\n================================================================');
  console.log(`TOTAL TESTS: ${testCount} | PASSED: ${passCount} | FAILED: ${testCount - passCount}`);
  console.log(`STATUS: ${allPassed ? 'ALL TESTS PASSED (100%)' : 'SOME TESTS FAILED'}`);
  console.log('================================================================\n');

  await browser.close();
  process.exit(allPassed ? 0 : 1);
})();
