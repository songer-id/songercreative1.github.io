const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('================================================================');
  console.log('TASK 2.4 — EXHAUSTIVE REAL CHROME BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Bypass login & navigate to edit product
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

  // -------------------------------------------------------------------------
  // TEST GROUP 1: TOMBOL AKSI BATAL / KEMBALI / SIMPAN DRAF (TASK 2)
  // -------------------------------------------------------------------------
  console.log('--- TEST GROUP 1: BUTTON VISUAL STYLES (BATAL / KEMBALI / SIMPAN DRAF) ---');
  // Check Step 1 Cancel button
  await navigateToStep(1);

  const btnCancelInfo = await page.evaluate(() => {
    const btn = document.getElementById('btn-step-1-cancel');
    const icon = btn ? btn.querySelector('i') : null;
    const cs = btn ? window.getComputedStyle(btn) : null;
    const iconCs = icon ? window.getComputedStyle(icon) : null;
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    return {
      exists: Boolean(btn),
      bgColor: cs ? cs.backgroundColor : null,
      borderTopWidth: cs ? cs.borderTopWidth : null,
      borderStyle: cs ? cs.borderTopStyle : null,
      textColor: cs ? cs.color : null,
      iconColor: iconCs ? iconCs.color : null,
      boxShadow: cs ? cs.boxShadow : null,
      rootPrimary
    };
  });

  report('Step 1 Batal: Button Exists', btnCancelInfo.exists);
  report('Step 1 Batal: Background Solid White', btnCancelInfo.bgColor === 'rgb(255, 255, 255)' || btnCancelInfo.bgColor === '#ffffff', `got: ${btnCancelInfo.bgColor}`);
  report('Step 1 Batal: Border is None / 0px', btnCancelInfo.borderTopWidth === '0px' || btnCancelInfo.borderStyle === 'none', `got: ${btnCancelInfo.borderTopWidth} ${btnCancelInfo.borderStyle}`);
  report('Step 1 Batal: Text Color Follows Brand Primary', btnCancelInfo.textColor === btnCancelInfo.rootPrimary || btnCancelInfo.textColor.includes('51, 181, 137'), `got: ${btnCancelInfo.textColor}`);
  report('Step 1 Batal: Icon Color Follows Brand Primary', btnCancelInfo.iconColor === btnCancelInfo.rootPrimary || btnCancelInfo.iconColor.includes('51, 181, 137'), `got: ${btnCancelInfo.iconColor}`);
  report('Step 1 Batal: No Box Shadow', btnCancelInfo.boxShadow === 'none', `got: ${btnCancelInfo.boxShadow}`);

  // Navigate to Step 2
  await navigateToStep(2);

  const step2BtnInfo = await page.evaluate(() => {
    const btnPrev = document.getElementById('btn-step-2-prev');
    const btnDraft = document.getElementById('btn-save-draft');
    const iconPrev = btnPrev ? btnPrev.querySelector('i') : null;
    const iconDraft = btnDraft ? btnDraft.querySelector('i') : null;

    const csPrev = btnPrev ? window.getComputedStyle(btnPrev) : null;
    const csDraft = btnDraft ? window.getComputedStyle(btnDraft) : null;
    const csIconPrev = iconPrev ? window.getComputedStyle(iconPrev) : null;
    const csIconDraft = iconDraft ? window.getComputedStyle(iconDraft) : null;
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();

    return {
      prevExists: Boolean(btnPrev),
      prevBg: csPrev ? csPrev.backgroundColor : null,
      prevBorderWidth: csPrev ? csPrev.borderTopWidth : null,
      prevColor: csPrev ? csPrev.color : null,
      prevIconColor: csIconPrev ? csIconPrev.color : null,
      prevShadow: csPrev ? csPrev.boxShadow : null,

      draftExists: Boolean(btnDraft),
      draftBg: csDraft ? csDraft.backgroundColor : null,
      draftBorderWidth: csDraft ? csDraft.borderTopWidth : null,
      draftColor: csDraft ? csDraft.color : null,
      draftIconColor: csIconDraft ? csIconDraft.color : null,
      draftShadow: csDraft ? csDraft.boxShadow : null,

      rootPrimary
    };
  });

  report('Step 2 Kembali: Button Exists', step2BtnInfo.prevExists);
  report('Step 2 Kembali: Background Solid White', step2BtnInfo.prevBg === 'rgb(255, 255, 255)' || step2BtnInfo.prevBg === '#ffffff', `got: ${step2BtnInfo.prevBg}`);
  report('Step 2 Kembali: Border is None / 0px', step2BtnInfo.prevBorderWidth === '0px', `got: ${step2BtnInfo.prevBorderWidth}`);
  report('Step 2 Kembali: Text Color Follows Brand Primary', step2BtnInfo.prevColor === step2BtnInfo.rootPrimary || step2BtnInfo.prevColor.includes('51, 181, 137'), `got: ${step2BtnInfo.prevColor}`);
  report('Step 2 Kembali: Icon Color Follows Brand Primary', step2BtnInfo.prevIconColor === step2BtnInfo.rootPrimary || step2BtnInfo.prevIconColor.includes('51, 181, 137'), `got: ${step2BtnInfo.prevIconColor}`);
  report('Step 2 Kembali: No Box Shadow', step2BtnInfo.prevShadow === 'none', `got: ${step2BtnInfo.prevShadow}`);

  report('Step 2 Simpan Draf: Button Exists', step2BtnInfo.draftExists);
  report('Step 2 Simpan Draf: Background Solid White', step2BtnInfo.draftBg === 'rgb(255, 255, 255)' || step2BtnInfo.draftBg === '#ffffff', `got: ${step2BtnInfo.draftBg}`);
  report('Step 2 Simpan Draf: Border is None / 0px', step2BtnInfo.draftBorderWidth === '0px', `got: ${step2BtnInfo.draftBorderWidth}`);
  report('Step 2 Simpan Draf: Text Color Follows Brand Primary', step2BtnInfo.draftColor === step2BtnInfo.rootPrimary || step2BtnInfo.draftColor.includes('51, 181, 137'), `got: ${step2BtnInfo.draftColor}`);
  report('Step 2 Simpan Draf: Icon Color Follows Brand Primary', step2BtnInfo.draftIconColor === step2BtnInfo.rootPrimary || step2BtnInfo.draftIconColor.includes('51, 181, 137'), `got: ${step2BtnInfo.draftIconColor}`);
  report('Step 2 Simpan Draf: No Box Shadow', step2BtnInfo.draftShadow === 'none', `got: ${step2BtnInfo.draftShadow}`);

  // Test dynamic brand color change (Indigo)
  console.log('\n--- TEST BRAND THEME REACTIVITY ---');
  await page.evaluate(() => {
    const s = DB.getSettings();
    s.primary_color = '#4f46e5';
    DB.saveSettings(s);
    document.documentElement.style.setProperty('--color-primary', '#4f46e5');
    if (window.AdminApp && AdminApp.syncHeaderAndTheme) AdminApp.syncHeaderAndTheme();
    if (window.syncProductFormTheme) window.syncProductFormTheme();
  });
  await page.waitForTimeout(200);

  const themeCheck = await page.evaluate(() => {
    const btnPrev = document.getElementById('btn-step-2-prev');
    const btnDraft = document.getElementById('btn-save-draft');
    return {
      prevColor: window.getComputedStyle(btnPrev).color,
      draftColor: window.getComputedStyle(btnDraft).color
    };
  });
  report('Theme Change: Kembali text updates to indigo (#4f46e5)', themeCheck.prevColor.includes('79, 70, 229'), `got: ${themeCheck.prevColor}`);
  report('Theme Change: Simpan Draf text updates to indigo (#4f46e5)', themeCheck.draftColor.includes('79, 70, 229'), `got: ${themeCheck.draftColor}`);

  // Reset theme back
  await page.evaluate(() => {
    const s = DB.getSettings();
    s.primary_color = '#33b589';
    DB.saveSettings(s);
    document.documentElement.style.setProperty('--color-primary', '#33b589');
    if (window.AdminApp && AdminApp.syncHeaderAndTheme) AdminApp.syncHeaderAndTheme();
    if (window.syncProductFormTheme) window.syncProductFormTheme();
  });
  await page.waitForTimeout(100);

  // -------------------------------------------------------------------------
  // TEST GROUP 2: BORDER RADIUS TOMBOL PREVIEW (TASK 3)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 2: BORDER RADIUS OF PREVIEW BUTTONS ---');
  const radiiCheck = await page.evaluate(() => {
    const tabPassive = document.getElementById('btn-preview-mode-passive');
    const tabTest = document.getElementById('btn-preview-mode-test');
    const fabDesk = document.getElementById('btn-expand-preview-sidebar');
    const fabMob = document.getElementById('btn-fab-live-preview');
    const tabContainer = document.querySelector('.preview-tab-pill-container');

    return {
      tabPassiveRadius: tabPassive ? window.getComputedStyle(tabPassive).borderRadius : null,
      tabTestRadius: tabTest ? window.getComputedStyle(tabTest).borderRadius : null,
      fabDeskRadius: fabDesk ? window.getComputedStyle(fabDesk).borderRadius : null,
      fabMobRadius: fabMob ? window.getComputedStyle(fabMob).borderRadius : null,
      tabContainerRadius: tabContainer ? window.getComputedStyle(tabContainer).borderRadius : null
    };
  });

  report('Tab Pratinjau Radius: rounded-md (6px, not pill/rounded-full)', radiiCheck.tabPassiveRadius === '6px', `got: ${radiiCheck.tabPassiveRadius}`);
  report('Tab Uji Coba Radius: rounded-md (6px, not pill/rounded-full)', radiiCheck.tabTestRadius === '6px', `got: ${radiiCheck.tabTestRadius}`);
  report('Tab Container Radius: rounded-lg (8px, modern & compact)', radiiCheck.tabContainerRadius === '8px', `got: ${radiiCheck.tabContainerRadius}`);
  report('FAB Desktop Radius: medium modern (6px/8px, not rounded-full pill)', ['6px', '8px'].includes(radiiCheck.fabDeskRadius), `got: ${radiiCheck.fabDeskRadius}`);
  report('FAB Mobile Radius: medium modern (6px/8px, not rounded-full pill)', ['6px', '8px'].includes(radiiCheck.fabMobRadius), `got: ${radiiCheck.fabMobRadius}`);

  // -------------------------------------------------------------------------
  // TEST GROUP 3: FIXED FOOTER PREVIEW DETAIL PRODUK (TASK 1 - DESKTOP)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 3: FIXED PREVIEW DETAIL FOOTER (DESKTOP) ---');
  const deskFooterCheck = await page.evaluate(() => {
    const sidebar = document.getElementById('desktop-preview-sidebar');
    const body = document.getElementById('desktop-preview-body');
    const card = document.querySelector('#desktop-preview-body .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;
    const bottomBar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');

    return {
      sidebarBottom: sidebar ? sidebar.getBoundingClientRect().bottom : 0,
      barTop: bottomBar ? bottomBar.getBoundingClientRect().top : 0,
      barBottom: bottomBar ? bottomBar.getBoundingClientRect().bottom : 0,
      isBarVisible: bottomBar ? bottomBar.getBoundingClientRect().bottom <= sidebar.getBoundingClientRect().bottom : false,
      bodyScrollHeight: body ? body.scrollHeight : 0,
      bodyClientHeight: body ? body.clientHeight : 0,
      contentScrollHeight: scrollContent ? scrollContent.scrollHeight : 0,
      contentClientHeight: scrollContent ? scrollContent.clientHeight : 0
    };
  });

  report('Desktop: Bottom Bar Visible Inside Sidebar', deskFooterCheck.isBarVisible);
  report('Desktop: Content Is Independently Scrollable', deskFooterCheck.contentScrollHeight > deskFooterCheck.contentClientHeight, `scroll: ${deskFooterCheck.contentScrollHeight} vs client: ${deskFooterCheck.contentClientHeight}`);

  // Scroll content inside card
  const initialBarTop = deskFooterCheck.barTop;
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    if (scrollContent) scrollContent.scrollTop = 150;
  });
  await page.waitForTimeout(200);

  const deskScrolledCheck = await page.evaluate(() => {
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    const bottomBar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    return {
      scrollTop: scrollContent ? scrollContent.scrollTop : 0,
      barTop: bottomBar ? bottomBar.getBoundingClientRect().top : 0,
      barBottom: bottomBar ? bottomBar.getBoundingClientRect().bottom : 0
    };
  });

  report('Desktop: Content Scrolled 150px', deskScrolledCheck.scrollTop >= 140, `scrollTop: ${deskScrolledCheck.scrollTop}`);
  report('Desktop: Footer Bottom Bar Did NOT Move During Scroll', Math.abs(deskScrolledCheck.barTop - initialBarTop) < 1, `initial: ${initialBarTop}, after: ${deskScrolledCheck.barTop}`);

  // Scroll to extreme bottom
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    if (scrollContent) scrollContent.scrollTop = scrollContent.scrollHeight;
  });
  await page.waitForTimeout(200);

  const deskBottomCheck = await page.evaluate(() => {
    const sidebar = document.getElementById('desktop-preview-sidebar');
    const bottomBar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    return {
      isBarVisible: bottomBar ? bottomBar.getBoundingClientRect().bottom <= sidebar.getBoundingClientRect().bottom : false,
      barTop: bottomBar ? bottomBar.getBoundingClientRect().top : 0
    };
  });
  report('Desktop: Footer Remains Visible When Scrolled to Bottom', deskBottomCheck.isBarVisible);

  // -------------------------------------------------------------------------
  // TEST GROUP 4: FIXED FOOTER PREVIEW DETAIL PRODUK (TASK 1 - MOBILE)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 4: FIXED PREVIEW DETAIL FOOTER (MOBILE) ---');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(500);

  const mobFooterCheck = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const bottomBar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');

    const sheetRect = sheet ? sheet.getBoundingClientRect() : {};
    const barRect = bottomBar ? bottomBar.getBoundingClientRect() : {};

    return {
      sheetTop: sheetRect.top,
      sheetBottom: sheetRect.bottom,
      barTop: barRect.top,
      barBottom: barRect.bottom,
      isBarInsideSheet: barRect.bottom <= sheetRect.bottom + 1,
      contentScrollHeight: scrollContent ? scrollContent.scrollHeight : 0,
      contentClientHeight: scrollContent ? scrollContent.clientHeight : 0
    };
  });

  report('Mobile: Bottom Bar Visible Inside Drawer Sheet (Not offscreen)', mobFooterCheck.isBarInsideSheet, `barBottom: ${mobFooterCheck.barBottom} <= sheetBottom: ${mobFooterCheck.sheetBottom}`);
  report('Mobile: Content Is Independently Scrollable', mobFooterCheck.contentScrollHeight > mobFooterCheck.contentClientHeight, `scroll: ${mobFooterCheck.contentScrollHeight} vs client: ${mobFooterCheck.contentClientHeight}`);

  // Scroll content inside card on mobile
  const initialMobBarTop = mobFooterCheck.barTop;
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    if (scrollContent) scrollContent.scrollTop = 120;
  });
  await page.waitForTimeout(200);

  const mobScrolledCheck = await page.evaluate(() => {
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    const bottomBar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    return {
      scrollTop: scrollContent ? scrollContent.scrollTop : 0,
      barTop: bottomBar ? bottomBar.getBoundingClientRect().top : 0
    };
  });

  report('Mobile: Content Scrolled 120px', mobScrolledCheck.scrollTop >= 110, `scrollTop: ${mobScrolledCheck.scrollTop}`);
  report('Mobile: Footer Bottom Bar Did NOT Move During Scroll', Math.abs(mobScrolledCheck.barTop - initialMobBarTop) < 1, `initial: ${initialMobBarTop}, after: ${mobScrolledCheck.barTop}`);

  // Close mobile drawer and reopen
  await page.evaluate(() => {
    const closeBtn = document.getElementById('btn-close-mobile-preview');
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(350);

  const closedSheetCheck = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const cs = sheet ? window.getComputedStyle(sheet) : null;
    return sheet ? sheet.classList.contains('translate-y-full') : false;
  });
  report('Mobile: Drawer Closes Smoothly (translate-y-full)', closedSheetCheck);

  // -------------------------------------------------------------------------
  // TEST GROUP 5: CTA BUTTON FUNCTIONS (WHATSAPP, KERANJANG, BELI SEKARANG)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 5: CTA BUTTON FUNCTIONALITY ---');
  // Reset viewport to desktop
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);

  // Switch to Test Mode
  // Configure valid simple state so canActivateTestMode() passes
  await page.evaluate(() => {
    const p = ProductForm.getPrimaryState();
    p.name = 'Produk Test Preview';
    p.category_id = 'cat-1';
    p.has_variants = false;
    p.price = 50000;
    p.stock = 100;
    p.is_unlimited_stock = false;
    p.max_order_type = 'unlimited';
    p.is_unlimited_max_order = true;
    p.has_custom_labels = false;

    const nameInp = document.getElementById('input-prod-name');
    if (nameInp) nameInp.value = 'Produk Test Preview';
    const singlePriceInp = document.getElementById('input-single-price');
    if (singlePriceInp) singlePriceInp.value = '50000';
    const stockInp = document.getElementById('input-stock-qty');
    if (stockInp) stockInp.value = '100';
    const maxOrderInp = document.getElementById('input-normal-max-order');
    if (maxOrderInp) maxOrderInp.value = 'Tanpa Batas';

    ProductForm.updateProductCardLivePreview();
  });
  await page.waitForTimeout(300);

  await page.locator('#btn-preview-mode-test').click();
  await page.waitForTimeout(400);

  // 1. WhatsApp Button
  const waBtnLocator = page.locator('#card-live-preview-box .btn-preview-chat-wa');
  await assert(await waBtnLocator.count() > 0, 'WhatsApp button exists in live preview box');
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
  await assert(await cartBtnLocator.count() > 0, 'Cart button exists in live preview box');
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
  await assert(await buyBtnLocator.count() > 0, 'Buy button exists in live preview box');
  await buyBtnLocator.first().click();
  await page.waitForTimeout(300);

  const buyDrawerOpen = await page.evaluate(() => {
    const root = document.querySelector('#card-live-preview-box .mini-pdp-drawer-root');
    return root && !root.classList.contains('hidden');
  });
  report('Beli Sekarang Button: Opens Shopee Buy Drawer', buyDrawerOpen);

  // -------------------------------------------------------------------------
  // TEST GROUP 6: REGRESSION TESTS (TASKS 2.1 - 2.3)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 6: REGRESSION TESTS (TASKS 2.1 - 2.3) ---');
  // Fixed Footer Action Step 1 & Step 2
  const footerRegress = await page.evaluate(() => {
    const f1 = document.getElementById('step1-footer-actions');
    const f2 = document.getElementById('step2-footer-actions');
    const cs2 = f2 ? window.getComputedStyle(f2) : null;
    return {
      f2Position: cs2 ? cs2.position : null,
      f2BorderTop: cs2 ? cs2.borderTopWidth : null
    };
  });
  report('Regression: Fixed Footer Position is fixed on desktop', footerRegress.f2Position === 'fixed', `got: ${footerRegress.f2Position}`);

  // Preview Price follows brand
  const priceCheck = await page.evaluate(() => {
    const price = document.querySelector('.mini-pdp-main-price');
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    const cs = price ? window.getComputedStyle(price) : null;
    return {
      priceColor: cs ? cs.color : null,
      rootPrimary
    };
  });
  report('Regression: Price Follows Brand Color', priceCheck.priceColor === priceCheck.rootPrimary || priceCheck.priceColor.includes('51, 181, 137'), `got: ${priceCheck.priceColor}`);

  // Eye icon discount simulation button
  const eyeSimCheck = await page.evaluate(() => {
    const btn = document.getElementById('btn-simulate-discount-preview');
    return {
      exists: Boolean(btn),
      hasIcon: Boolean(btn && btn.querySelector('i'))
    };
  });
  report('Regression: Eye Icon Discount Simulation Button Exists', eyeSimCheck.exists && eyeSimCheck.hasIcon);

  console.log('\n================================================================');
  console.log(`FINAL RESULT: ${passCount} / ${testCount} CHECKS PASSED (${Math.round((passCount / testCount) * 100)}%)`);
  console.log('================================================================');

  await browser.close();
  process.exit(allPassed ? 0 : 1);
})();
