const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('================================================================');
  console.log('TASK 2.5 — EXHAUSTIVE REAL CHROME BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  async function loadEditProduct() {
    await page.evaluate(() => {
      const loginScreen = document.getElementById('admin-login-screen');
      if (loginScreen) {
        loginScreen.classList.add('hidden');
        loginScreen.style.display = 'none';
      }
      const app = document.getElementById('admin-app');
      if (app) app.classList.remove('hidden');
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
    await page.waitForTimeout(500);
  }

  let testCount = 0;
  let passCount = 0;
  let allPassed = true;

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

  await loadEditProduct();

  const expectedTooltipText = 'Hanya untuk referensi saja, tampilan di aplikasi mungkin akan sedikit berbeda.';

  // -------------------------------------------------------------------------
  // TEST GROUP 1: STEP 1 DESKTOP TOOLTIP & HEADER COMPACTNESS (PENGUJIAN 1, 5, 6, 7)
  // -------------------------------------------------------------------------
  console.log('--- TEST GROUP 1: STEP 1 DESKTOP TOOLTIP & HEADER COMPACTNESS ---');
  await navigateToStep(1);

  // Check title
  const s1Title = await page.evaluate(() => {
    const el = document.querySelector('#desktop-preview-header-content .preview-header-title');
    return el ? el.textContent.trim() : '';
  });
  report('Step 1 Desktop Title is "Preview Kartu Produk"', s1Title === 'Preview Kartu Produk', `got: "${s1Title}"`);

  // Check info trigger exists and icon is bi-info-circle
  const s1TriggerInfo = await page.evaluate(() => {
    const btn = document.getElementById('btn-tooltip-preview-info');
    const icon = btn ? btn.querySelector('i') : null;
    return {
      exists: Boolean(btn),
      hasIcon: Boolean(icon && icon.classList.contains('bi-info-circle')),
      hasPopoverClass: Boolean(btn && btn.classList.contains('btn-help-popover'))
    };
  });
  report('Step 1 Desktop: Info Trigger Button Exists with bi-info-circle icon', s1TriggerInfo.exists && s1TriggerInfo.hasIcon && s1TriggerInfo.hasPopoverClass);

  // Trigger hover on desktop trigger
  await page.hover('#btn-tooltip-preview-info');
  await page.waitForTimeout(250);

  const s1TooltipState = await page.evaluate((expected) => {
    const portal = document.getElementById('sc-floating-tooltip');
    if (!portal) return { visible: false };
    const isHidden = portal.classList.contains('hidden');
    const text = portal.textContent.trim();
    const rect = portal.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const notClipped = rect.top >= 0 && rect.bottom <= vh && rect.left >= 0 && rect.right <= vw;

    return {
      visible: !isHidden,
      textMatches: text.includes(expected),
      actualText: text,
      notClipped,
      rect
    };
  }, expectedTooltipText);

  report('Step 1 Desktop: Tooltip appears on hover', s1TooltipState.visible);
  report('Step 1 Desktop: Tooltip text matches expected description', s1TooltipState.textMatches, `got: "${s1TooltipState.actualText}"`);
  report('Step 1 Desktop: Tooltip is within viewport boundaries (not clipped)', s1TooltipState.notClipped);

  // Move mouse away
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);

  const s1HiddenCheck = await page.evaluate(() => {
    const portal = document.getElementById('sc-floating-tooltip');
    return !portal || portal.classList.contains('hidden');
  });
  report('Step 1 Desktop: Tooltip closes cleanly on mouse leave', s1HiddenCheck);

  // -------------------------------------------------------------------------
  // TEST GROUP 2: STEP 2 DESKTOP TOOLTIP (PENGUJIAN 3, 5, 6)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 2: STEP 2 DESKTOP TOOLTIP ---');
  await navigateToStep(2);

  const s2Title = await page.evaluate(() => {
    const el = document.querySelector('#desktop-preview-header-content .preview-header-title');
    return el ? el.textContent.trim() : '';
  });
  report('Step 2 Desktop Title is "Preview Detail Produk"', s2Title === 'Preview Detail Produk', `got: "${s2Title}"`);

  // Hover on Step 2 desktop trigger
  await page.hover('#btn-tooltip-preview-info');
  await page.waitForTimeout(250);

  const s2TooltipState = await page.evaluate((expected) => {
    const portal = document.getElementById('sc-floating-tooltip');
    if (!portal) return { visible: false };
    const isHidden = portal.classList.contains('hidden');
    const text = portal.textContent.trim();
    const rect = portal.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const notClipped = rect.top >= 0 && rect.bottom <= vh && rect.left >= 0 && rect.right <= vw;

    return {
      visible: !isHidden,
      textMatches: text.includes(expected),
      actualText: text,
      notClipped
    };
  }, expectedTooltipText);

  report('Step 2 Desktop: Tooltip appears on hover', s2TooltipState.visible);
  report('Step 2 Desktop: Tooltip text matches expected description', s2TooltipState.textMatches, `got: "${s2TooltipState.actualText}"`);
  report('Step 2 Desktop: Tooltip is within viewport boundaries (not clipped)', s2TooltipState.notClipped);

  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);

  // -------------------------------------------------------------------------
  // TEST GROUP 3: MOBILE TOOLTIP (STEP 1 & STEP 2) (PENGUJIAN 2, 4, 5, 6)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 3: MOBILE TOOLTIP INTERACTIONS (STEP 1 & STEP 2) ---');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);

  // Open mobile preview sheet
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(400);

  // Mobile Step 2 Tooltip click/tap toggle
  await page.click('#btn-tooltip-preview-info-mob');
  await page.waitForTimeout(300);

  const mobS2TooltipState = await page.evaluate((expected) => {
    const portal = document.getElementById('sc-floating-tooltip');
    if (!portal) return { visible: false };
    const isHidden = portal.classList.contains('hidden');
    const text = portal.textContent.trim();
    const rect = portal.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const notClipped = rect.top >= 0 && rect.bottom <= vh && rect.left >= 0 && rect.right <= vw;

    return {
      visible: !isHidden,
      textMatches: text.includes(expected),
      notClipped,
      rect
    };
  }, expectedTooltipText);

  report('Step 2 Mobile: Tooltip opens on tap/click', mobS2TooltipState.visible);
  report('Step 2 Mobile: Tooltip text matches expected description', mobS2TooltipState.textMatches);
  report('Step 2 Mobile: Tooltip is within mobile viewport boundaries (not clipped)', mobS2TooltipState.notClipped);

  // Wait 350ms so timeSinceOpen > 250ms, then tap again to close
  await page.waitForTimeout(350);
  await page.click('#btn-tooltip-preview-info-mob');
  await page.waitForTimeout(300);

  const mobS2Closed = await page.evaluate(() => {
    const portal = document.getElementById('sc-floating-tooltip');
    return !portal || portal.classList.contains('hidden');
  });
  report('Step 2 Mobile: Tooltip closes when tapping trigger again', mobS2Closed);

  // Close mobile drawer & switch to Step 1
  await page.evaluate(() => {
    const closeBtn = document.getElementById('btn-close-mobile-preview');
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(350);

  await navigateToStep(1);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(400);

  // Mobile Step 1 Tooltip click/tap toggle
  await page.click('#btn-tooltip-preview-info-mob');
  await page.waitForTimeout(300);

  const mobS1TooltipState = await page.evaluate((expected) => {
    const portal = document.getElementById('sc-floating-tooltip');
    if (!portal) return { visible: false };
    return {
      visible: !portal.classList.contains('hidden'),
      textMatches: portal.textContent.trim().includes(expected)
    };
  }, expectedTooltipText);

  report('Step 1 Mobile: Tooltip opens on tap/click', mobS1TooltipState.visible);
  report('Step 1 Mobile: Tooltip text matches expected description', mobS1TooltipState.textMatches);

  // Tap outside to close (e.g. click on header background)
  await page.click('#mobile-preview-header');
  await page.waitForTimeout(300);

  const mobS1ClosedOutside = await page.evaluate(() => {
    const portal = document.getElementById('sc-floating-tooltip');
    return !portal || portal.classList.contains('hidden');
  });
  report('Step 1 Mobile: Tooltip closes when tapping outside', mobS1ClosedOutside);

  // -------------------------------------------------------------------------
  // TEST GROUP 4: COMPACT WRAPPER SIMULASI DISKON (PENGUJIAN 8, 12)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 4: COMPACT WRAPPER SIMULASI DISKON & EXPANDED PREVIEW AREA ---');
  // Return to Desktop
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);
  await navigateToStep(2);

  const compactDeskMetrics = await page.evaluate(() => {
    const wrap = document.getElementById('wrapper-simulate-discount-preview');
    const btn = document.getElementById('btn-simulate-discount-preview');
    const card = document.querySelector('#desktop-preview-body .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;

    return {
      wrapHeight: wrap ? wrap.getBoundingClientRect().height : 0,
      btnHeight: btn ? btn.getBoundingClientRect().height : 0,
      scrollContentHeight: scrollContent ? scrollContent.clientHeight : 0
    };
  });

  report('Desktop: Wrapper Simulasi Diskon height is reduced (compact <= 34px)', compactDeskMetrics.wrapHeight <= 34, `got: ${compactDeskMetrics.wrapHeight}px`);
  report('Desktop: Button Simulasi Diskon height is compact (<= 30px)', compactDeskMetrics.btnHeight <= 30, `got: ${compactDeskMetrics.btnHeight}px`);
  report('Desktop: Mini PDP Scroll Content Area is expanded (>= 515px, baseline was 497px)', compactDeskMetrics.scrollContentHeight >= 515, `got: ${compactDeskMetrics.scrollContentHeight}px`);

  // Mobile compact metrics
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(400);

  const compactMobMetrics = await page.evaluate(() => {
    const wrap = document.getElementById('wrapper-simulate-discount-preview-mob');
    const btn = document.getElementById('btn-simulate-discount-preview-mob');
    const card = document.querySelector('#mobile-card-preview-container .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;

    return {
      wrapHeight: wrap ? wrap.getBoundingClientRect().height : 0,
      btnHeight: btn ? btn.getBoundingClientRect().height : 0,
      scrollContentHeight: scrollContent ? scrollContent.clientHeight : 0
    };
  });

  report('Mobile: Button Touch Area is comfortable (>= 36px)', compactMobMetrics.btnHeight >= 36, `got: ${compactMobMetrics.btnHeight}px`);
  report('Mobile: Mini PDP Scroll Content Area is expanded (>= 380px, baseline was 357px)', compactMobMetrics.scrollContentHeight >= 380, `got: ${compactMobMetrics.scrollContentHeight}px`);

  // -------------------------------------------------------------------------
  // TEST GROUP 5: SIMULASI DISKON FUNCTIONALITY & SYNC (PENGUJIAN 9, 10, 11)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 5: SIMULASI DISKON FUNCTIONALITY & SYNC ---');
  // Reset to desktop
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);

  // Initial state should be inactive
  const initialDiscountState = await page.evaluate(() => {
    const btnDesk = document.getElementById('btn-simulate-discount-preview');
    const iconDesk = btnDesk ? btnDesk.querySelector('i') : null;
    return {
      pressed: btnDesk ? btnDesk.getAttribute('aria-pressed') : null,
      iconClass: iconDesk ? iconDesk.className : null
    };
  });
  report('Initial Discount Simulation: Inactive (aria-pressed="false", bi-eye-slash-fill)', initialDiscountState.pressed === 'false' && initialDiscountState.iconClass.includes('bi-eye-slash-fill'));

  // Click to activate discount simulation
  await page.click('#btn-simulate-discount-preview');
  await page.waitForTimeout(300);

  const activeDiscountState = await page.evaluate(() => {
    const btnDesk = document.getElementById('btn-simulate-discount-preview');
    const btnMob = document.getElementById('btn-simulate-discount-preview-mob');
    const iconDesk = btnDesk ? btnDesk.querySelector('i') : null;
    const iconMob = btnMob ? btnMob.querySelector('i') : null;
    const iconBox = btnDesk ? btnDesk.querySelector('.simulate-discount-icon-box') : null;

    return {
      deskPressed: btnDesk ? btnDesk.getAttribute('aria-pressed') : null,
      mobPressed: btnMob ? btnMob.getAttribute('aria-pressed') : null,
      deskIcon: iconDesk ? iconDesk.className : null,
      mobIcon: iconMob ? iconMob.className : null,
      iconColor: iconBox ? window.getComputedStyle(iconBox).color : null
    };
  });

  report('Simulasi Diskon Active: Desktop toggled ON (bi-eye-fill)', activeDiscountState.deskPressed === 'true' && activeDiscountState.deskIcon.includes('bi-eye-fill'));
  report('Simulasi Diskon Active: Mobile synchronized ON (bi-eye-fill)', activeDiscountState.mobPressed === 'true' && activeDiscountState.mobIcon.includes('bi-eye-fill'));
  report('Simulasi Diskon Active: Icon uses brand primary color', activeDiscountState.iconColor.includes('51, 181, 137') || activeDiscountState.iconColor.includes('var(--color-primary)'), `got: ${activeDiscountState.iconColor}`);

  // Click again to deactivate
  await page.click('#btn-simulate-discount-preview');
  await page.waitForTimeout(300);

  const deactiveDiscountState = await page.evaluate(() => {
    const btnDesk = document.getElementById('btn-simulate-discount-preview');
    const iconDesk = btnDesk ? btnDesk.querySelector('i') : null;
    return {
      deskPressed: btnDesk ? btnDesk.getAttribute('aria-pressed') : null,
      deskIcon: iconDesk ? iconDesk.className : null
    };
  });
  report('Simulasi Diskon Inactive: Desktop toggled OFF (bi-eye-slash-fill)', deactiveDiscountState.deskPressed === 'false' && deactiveDiscountState.deskIcon.includes('bi-eye-slash-fill'));

  // -------------------------------------------------------------------------
  // TEST GROUP 6: FOOTER CTA PREVIEW DETAIL PRODUK (PENGUJIAN 13)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 6: FOOTER CTA PREVIEW REMAINS FIXED & FUNCTIONAL ---');
  // Configure valid simple state so canActivateTestMode() passes
  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.name = 'Produk Test Preview 2.5';
    p.category_id = 'cat-1';
    p.has_variants = false;
    p.price = 50000;
    p.stock = 100;
    p.is_unlimited_stock = false;
    p.max_order_type = 'unlimited';
    p.is_unlimited_max_order = true;
    p.has_custom_labels = false;

    const nameInp = document.getElementById('input-prod-name');
    if (nameInp) nameInp.value = 'Produk Test Preview 2.5';
    const singlePriceInp = document.getElementById('input-single-price');
    if (singlePriceInp) singlePriceInp.value = '50000';
    const stockInp = document.getElementById('input-stock-qty');
    if (stockInp) stockInp.value = '100';
    const maxOrderInp = document.getElementById('input-normal-max-order');
    if (maxOrderInp) maxOrderInp.value = 'Tanpa Batas';

    ProductForm.updateProductCardLivePreview();
  });
  await page.waitForTimeout(300);

  // Verify Footer CTA did not move during scrolling
  const initialBarTop = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    return bar ? bar.getBoundingClientRect().top : 0;
  });

  await page.evaluate(() => {
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    if (scrollContent) scrollContent.scrollTop = 150;
  });
  await page.waitForTimeout(200);

  const scrolledBarTop = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    return bar ? bar.getBoundingClientRect().top : 0;
  });

  report('Preview Footer CTA: Did NOT move during content scrolling', Math.abs(scrolledBarTop - initialBarTop) < 1, `initial: ${initialBarTop}, scrolled: ${scrolledBarTop}`);

  // Test Test Mode activation and CTA buttons
  await page.locator('#btn-preview-mode-test').click();
  await page.waitForTimeout(400);

  // 1. WhatsApp Button
  const waBtnLocator = page.locator('#card-live-preview-box .btn-preview-chat-wa');
  await assert(await waBtnLocator.count() > 0, 'WhatsApp button exists');
  await waBtnLocator.first().click();
  await page.waitForTimeout(300);

  const waModalVisible = await page.evaluate(() => {
    const modalRoot = document.getElementById('preview-scoped-modal-root');
    return modalRoot && !modalRoot.classList.contains('hidden') && modalRoot.innerHTML.includes('WhatsApp');
  });
  report('WhatsApp Button: Opens WhatsApp Simulation Modal', waModalVisible);

  // Close WhatsApp Modal
  await page.evaluate(() => {
    const closeBtn = document.querySelector('#preview-scoped-modal-root .btn-close-preview-test-modal') || document.querySelector('#preview-scoped-modal-root button');
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(300);

  // 2. Keranjang Button
  const cartBtnLocator = page.locator('#card-live-preview-box .btn-preview-add-cart');
  await assert(await cartBtnLocator.count() > 0, 'Cart button exists');
  await cartBtnLocator.first().click();
  await page.waitForTimeout(300);

  const cartDrawerOpen = await page.evaluate(() => {
    const root = document.querySelector('#card-live-preview-box .mini-pdp-drawer-root');
    return root && !root.classList.contains('hidden');
  });
  report('Keranjang Button: Opens Shopee Variation Drawer', cartDrawerOpen);

  // Close drawer
  await page.evaluate(() => {
    const closeBtn = document.querySelector('#card-live-preview-box .btn-close-shopee-drawer') || document.querySelector('#card-live-preview-box .mini-pdp-drawer-backdrop');
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(300);

  // 3. Beli Sekarang Button
  const buyBtnLocator = page.locator('#card-live-preview-box .btn-preview-buy-now');
  await assert(await buyBtnLocator.count() > 0, 'Buy button exists');
  await buyBtnLocator.first().click();
  await page.waitForTimeout(300);

  const buyDrawerOpen = await page.evaluate(() => {
    const root = document.querySelector('#card-live-preview-box .mini-pdp-drawer-root');
    return root && !root.classList.contains('hidden');
  });
  report('Beli Sekarang Button: Opens Shopee Buy Drawer', buyDrawerOpen);

  // -------------------------------------------------------------------------
  // TEST GROUP 7: REGRESSION TESTS TASK 2.4 (PENGUJIAN 14)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 7: REGRESSION CHECKS (TASK 2.4) ---');
  const task24Regress = await page.evaluate(() => {
    const f1 = document.getElementById('step1-footer-actions');
    const f2 = document.getElementById('step2-footer-actions');
    const btnCancel = document.getElementById('btn-step-1-cancel');
    const btnPrev = document.getElementById('btn-step-2-prev');
    const btnDraft = document.getElementById('btn-save-draft');

    const csF2 = f2 ? window.getComputedStyle(f2) : null;
    const csPrev = btnPrev ? window.getComputedStyle(btnPrev) : null;
    const csDraft = btnDraft ? window.getComputedStyle(btnDraft) : null;

    const tabPassive = document.getElementById('btn-preview-mode-passive');
    const tabTest = document.getElementById('btn-preview-mode-test');

    return {
      f2Pos: csF2 ? csF2.position : null,
      prevBg: csPrev ? csPrev.backgroundColor : null,
      prevBorder: csPrev ? csPrev.borderTopWidth : null,
      prevColor: csPrev ? csPrev.color : null,
      draftBg: csDraft ? csDraft.backgroundColor : null,
      draftBorder: csDraft ? csDraft.borderTopWidth : null,
      draftColor: csDraft ? csDraft.color : null,
      tabPassiveRadius: tabPassive ? window.getComputedStyle(tabPassive).borderRadius : null,
      tabTestRadius: tabTest ? window.getComputedStyle(tabTest).borderRadius : null
    };
  });

  report('Regression: Fixed Footer Position is fixed on desktop', task24Regress.f2Pos === 'fixed', `got: ${task24Regress.f2Pos}`);
  report('Regression: Step 2 Kembali is solid white (#ffffff)', task24Regress.prevBg === 'rgb(255, 255, 255)');
  report('Regression: Step 2 Kembali has 0px border', task24Regress.prevBorder === '0px');
  report('Regression: Step 2 Kembali text follows brand color', task24Regress.prevColor.includes('51, 181, 137'));
  report('Regression: Step 2 Simpan Draf is solid white (#ffffff)', task24Regress.draftBg === 'rgb(255, 255, 255)');
  report('Regression: Step 2 Simpan Draf has 0px border', task24Regress.draftBorder === '0px');
  report('Regression: Step 2 Simpan Draf text follows brand color', task24Regress.draftColor.includes('51, 181, 137'));
  report('Regression: Preview Tab buttons have modern 6px (rounded-md) radius', task24Regress.tabPassiveRadius === '6px' && task24Regress.tabTestRadius === '6px');

  // -------------------------------------------------------------------------
  // TEST GROUP 8: MULTI-VIEWPORT VERIFICATION (1366px, 1024px, 375px)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 8: MULTI-VIEWPORT VERIFICATION (1366px, 1024px, 375px) ---');
  for (const vp of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }, { width: 375, height: 667 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(200);

    const checkVp = await page.evaluate((width) => {
      if (width >= 1024) {
        const wrap = document.getElementById('wrapper-simulate-discount-preview');
        const trigger = document.getElementById('btn-tooltip-preview-info');
        return {
          wrapVisible: Boolean(wrap && wrap.getBoundingClientRect().height > 0),
          triggerVisible: Boolean(trigger && trigger.getBoundingClientRect().height > 0)
        };
      } else {
        const wrapMob = document.getElementById('wrapper-simulate-discount-preview-mob');
        const triggerMob = document.getElementById('btn-tooltip-preview-info-mob');
        return {
          wrapVisible: Boolean(wrapMob),
          triggerVisible: Boolean(triggerMob)
        };
      }
    }, vp.width);

    report(`Viewport ${vp.width}x${vp.height}: Header tooltip trigger and discount wrapper rendered cleanly`, checkVp.wrapVisible && checkVp.triggerVisible);
  }

  console.log('\n================================================================');
  console.log(`FINAL RESULT: ${passCount} / ${testCount} CHECKS PASSED (${Math.round((passCount / testCount) * 100)}%)`);
  console.log('================================================================');

  await browser.close();
  process.exit(allPassed ? 0 : 1);
})();
