const { chromium } = require('playwright');
const path = require('path');

(async () => {
  let passed = 0;
  let failed = 0;
  const errors = [];

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
      errors.push(message);
    }
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  const viewports = [
    { name: 'Desktop 1366x768', width: 1366, height: 768, isMobile: false },
    { name: 'Desktop 1024x768', width: 1024, height: 768, isMobile: false },
    { name: 'Mobile 390x844', width: 390, height: 844, isMobile: true },
    { name: 'Mobile 375x667', width: 375, height: 667, isMobile: true }
  ];

  for (const vp of viewports) {
    console.log(`\n======================================================================`);
    console.log(`VIEWPORT: ${vp.name}`);
    console.log(`======================================================================`);

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile
    });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(600);

    // Helper: Reset and initialize form in Step 2 with variants
    async function resetToStep2Variants() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Kemeja Formal Pria Songer Premium';
        p.has_variants = true;
        p.show_badge = false;
        p.has_custom_labels = false;
        const toggle = document.getElementById('toggle-enable-custom-labels');
        if (toggle) toggle.checked = false;

        const mats = ProductForm.getMaterialsState();
        if (mats && mats.length > 0) {
          mats.forEach((m, idx) => {
            m.name = m.name || ('Varian ' + (idx + 1));
            m.price = 50000;
            m.stock = 100;
          });
        }
        const fins = ProductForm.getFinishingsState();
        if (fins && fins.main && fins.main.length > 0) {
          fins.main.forEach((f, idx) => {
            f.name = f.name || ('Opsi ' + (idx + 1));
            f.price = 0;
            f.stock = 100;
          });
        }

        document.getElementById('btn-step-1-next')?.click();
      });
      await page.waitForTimeout(600);
    }

    // Helper: Reset and initialize form in Step 2 as Single Product
    async function resetToStep2Single() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Produk Tunggal Songer';
        p.has_variants = false;
        p.price = 75000;
        p.stock = 50;
        p.is_unlimited_stock = false;
        p.show_badge = false;
        p.has_custom_labels = false;

        const varToggle = document.getElementById('toggle-enable-variants');
        if (varToggle) {
          varToggle.checked = false;
          varToggle.dispatchEvent(new Event('change', { bubbles: true }));
        }

        const toggle = document.getElementById('toggle-enable-custom-labels');
        if (toggle) toggle.checked = false;

        document.getElementById('btn-step-1-next')?.click();
      });
      await page.waitForTimeout(600);
    }

    // Helper: Trigger validation popup and dismiss via OK
    async function triggerValidationAndDismiss() {
      if (vp.isMobile) {
        await page.evaluate(() => {
          ProductForm.openMobilePreview();
        });
        await page.waitForTimeout(400);

        await page.evaluate(() => {
          document.getElementById('btn-preview-mode-test-mob')?.click();
        });
      } else {
        await page.evaluate(() => {
          ProductForm.setSidebarState(true);
        });
        await page.waitForTimeout(300);

        await page.evaluate(() => {
          document.getElementById('btn-preview-mode-test')?.click();
        });
      }
      await page.waitForTimeout(300);

      // Dismiss via OK
      await page.evaluate((isMobile) => {
        const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
        const root = document.getElementById(rootId);
        const okBtn = root ? root.querySelector('.btn-confirm-validation-ok') : null;
        if (okBtn) okBtn.click();
      }, vp.isMobile);

      // Wait for drawer close & smooth scroll settling (320ms drawer delay + 500ms smooth scroll)
      await page.waitForTimeout(900);
    }

    // Helper: measure visibility relative to sticky subnav & fixed footer
    async function getElementVisibilityMetrics(selector) {
      return await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;

        const elRect = el.getBoundingClientRect();
        const subnavEl = document.getElementById('step2-subnav-fixed');
        const subnavRect = (subnavEl && subnavEl.offsetHeight > 0) ? subnavEl.getBoundingClientRect() : null;
        const subnavBottom = subnavRect ? subnavRect.bottom : 0;

        const footerEl = document.getElementById('step2-footer-actions');
        const isDesktop = window.innerWidth >= 1024;
        const footerRect = (footerEl && isDesktop) ? footerEl.getBoundingClientRect() : null;
        const footerTop = footerRect ? footerRect.top : window.innerHeight;

        const isFocused = document.activeElement === el;
        const hasHighlight = el.classList.contains('ring-amber-400') ||
          Boolean(el.closest('.variation-option-row, tr, .step2-section-card, .form-group, .space-y-1.5')?.classList.contains('ring-amber-400'));

        const isUnobstructed = (elRect.top >= subnavBottom - 1) && (elRect.bottom <= footerTop + 1);
        const isInViewport = (elRect.top >= 0) && (elRect.bottom <= window.innerHeight);

        return {
          found: true,
          elRect: { top: elRect.top, bottom: elRect.bottom, height: elRect.height },
          subnavBottom,
          footerTop,
          isFocused,
          hasHighlight,
          isUnobstructed,
          isInViewport
        };
      }, selector);
    }

    // ==================================================================
    // Skenario 1: Hanya Nama Produk tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 1: Hanya Nama Produk tidak valid (${vp.name}) ---`);
    await resetToStep2Variants();
    await page.evaluate(() => {
      ProductForm.getPrimaryState().name = '';
      const inp = document.getElementById('step2-input-name');
      if (inp) {
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      // Pre-scroll down to ensure upward autoscroll happens
      const vpEl = document.getElementById('admin-main-viewport');
      if (vpEl) vpEl.scrollTop = 500;
    });

    await triggerValidationAndDismiss();

    const m1 = await getElementVisibilityMetrics('#step2-input-name');
    assert(m1 && m1.found, `Elemen #step2-input-name ditemukan (${vp.name})`);
    assert(m1 && m1.isUnobstructed, `Input Nama Produk berada di bawah sticky subnav (top: ${Math.round(m1?.elRect.top)} >= subnavBottom: ${Math.round(m1?.subnavBottom)}) (${vp.name})`);
    assert(m1 && m1.isFocused, `Input Nama Produk menerima focus (${vp.name})`);
    assert(m1 && m1.hasHighlight, `Input Nama Produk memiliki highlight ring-amber-400 (${vp.name})`);

    // ==================================================================
    // Skenario 2: Hanya Harga Jual tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 2: Hanya Harga Jual tidak valid (${vp.name}) ---`);
    await resetToStep2Single();
    await page.evaluate(() => {
      ProductForm.getPrimaryState().price = '';
      const pInp = document.getElementById('input-single-price');
      if (pInp) {
        pInp.value = '';
        pInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    await triggerValidationAndDismiss();

    const m2 = await getElementVisibilityMetrics('#input-single-price');
    assert(m2 && m2.found, `Elemen #input-single-price ditemukan (${vp.name})`);
    assert(m2 && m2.isUnobstructed, `Input Harga Jual terlihat sepenuhnya dan bebas dari sticky header/footer (${vp.name})`);
    assert(m2 && m2.isFocused, `Input Harga Jual menerima focus (${vp.name})`);
    assert(m2 && m2.hasHighlight, `Input Harga Jual memiliki highlight ring-amber-400 (${vp.name})`);

    // ==================================================================
    // Skenario 3: Hanya Stok tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 3: Hanya Stok tidak valid (${vp.name}) ---`);
    await resetToStep2Single();
    await page.evaluate(() => {
      ProductForm.getPrimaryState().stock = '';
      const sInp = document.getElementById('input-stock-qty');
      if (sInp) {
        sInp.value = '';
        sInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    await triggerValidationAndDismiss();

    const m3 = await getElementVisibilityMetrics('#input-stock-qty');
    assert(m3 && m3.found, `Elemen #input-stock-qty ditemukan (${vp.name})`);
    assert(m3 && m3.isUnobstructed, `Input Stok terlihat sepenuhnya di viewport (${vp.name})`);
    assert(m3 && m3.isFocused, `Input Stok menerima focus (${vp.name})`);
    assert(m3 && m3.hasHighlight, `Input Stok memiliki highlight ring-amber-400 (${vp.name})`);

    // ==================================================================
    // Skenario 4: Field dalam accordion tertutup tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 4: Field dalam accordion tertutup tidak valid (${vp.name}) ---`);
    await resetToStep2Variants();
    await page.evaluate(() => {
      ProductForm.goToStep(1);
      const state = ProductForm.getCardAccordionState ? ProductForm.getCardAccordionState() : (window.cardAccordionState || {});
      state.footer = false;
      if (typeof syncCardAccordionDOM === 'function') syncCardAccordionDOM();
    });
    await page.waitForTimeout(300);

    const isAccordionClosedBefore = await page.evaluate(() => {
      const footerBody = document.getElementById('accordion-body-footer');
      return footerBody ? footerBody.classList.contains('hidden') : true;
    });
    assert(isAccordionClosedBefore, `Accordion body footer tertutup sebelum navigasi (${vp.name})`);

    await page.evaluate(() => {
      const target = document.getElementById('input-card-footer-text-side') || document.querySelector('#accordion-body-footer input');
      ProductForm.focusAndHighlightValidationTarget(target);
    });
    await page.waitForTimeout(600);

    const isAccordionOpenAfter = await page.evaluate(() => {
      const footerBody = document.getElementById('accordion-body-footer');
      return footerBody ? !footerBody.classList.contains('hidden') : false;
    });
    assert(isAccordionOpenAfter, `Accordion otomatis dibuka oleh fungsi navigasi (${vp.name})`);

    // ==================================================================
    // Skenario 5: Beberapa field tidak valid sekaligus (prioritaskan paling atas)
    // ==================================================================
    console.log(`\n--- Skenario 5: Beberapa field tidak valid sekaligus (prioritas paling atas) (${vp.name}) ---`);
    await resetToStep2Single();
    await page.evaluate(() => {
      ProductForm.getPrimaryState().name = '';
      ProductForm.getPrimaryState().price = '';
      ProductForm.getPrimaryState().stock = '';

      const nInp = document.getElementById('step2-input-name');
      if (nInp) nInp.value = '';
      const pInp = document.getElementById('input-single-price');
      if (pInp) pInp.value = '';
      const sInp = document.getElementById('input-stock-qty');
      if (sInp) sInp.value = '';

      const vpEl = document.getElementById('admin-main-viewport');
      if (vpEl) vpEl.scrollTop = 500;
    });

    const check5 = await page.evaluate(() => {
      const res = ProductForm.canActivateTestMode();
      return {
        allowed: res.allowed,
        missingCount: res.missingItems.length,
        targetId: res.targetEl?.id
      };
    });
    assert(!check5.allowed, `canActivateTestMode mengembalikan false (${vp.name})`);
    assert(check5.missingCount >= 3, `Seluruh field tidak valid terkumpul (${check5.missingCount} items) (${vp.name})`);
    assert(check5.targetId === 'step2-input-name', `Target terpilih adalah field paling atas (#step2-input-name), bukan harga/stok (${vp.name})`);

    await triggerValidationAndDismiss();
    const m5 = await getElementVisibilityMetrics('#step2-input-name');
    assert(m5 && m5.isFocused, `Field paling atas (#step2-input-name) difokuskan (${vp.name})`);
    assert(m5 && m5.isUnobstructed, `Field paling atas tidak tertutup sticky subnav (${vp.name})`);

    // ==================================================================
    // Skenario 6: Field paling atas valid, field berikutnya tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 6: Field paling atas valid, field berikutnya tidak valid (${vp.name}) ---`);
    await resetToStep2Single();
    await page.evaluate(() => {
      ProductForm.getPrimaryState().name = 'Kemeja Formal Pria Songer';
      ProductForm.getPrimaryState().price = '';
      ProductForm.getPrimaryState().stock = '';

      const nInp = document.getElementById('step2-input-name');
      if (nInp) nInp.value = 'Kemeja Formal Pria Songer';
      const pInp = document.getElementById('input-single-price');
      if (pInp) pInp.value = '';
      const sInp = document.getElementById('input-stock-qty');
      if (sInp) sInp.value = '';
    });

    const check6 = await page.evaluate(() => {
      const res = ProductForm.canActivateTestMode();
      return {
        targetId: res.targetEl?.id
      };
    });
    assert(check6.targetId === 'input-single-price', `Target terpilih adalah Harga (#input-single-price) karena Nama valid (${vp.name})`);

    await triggerValidationAndDismiss();
    const m6 = await getElementVisibilityMetrics('#input-single-price');
    assert(m6 && m6.isFocused, `Input Harga difokuskan (${vp.name})`);
    assert(m6 && m6.isUnobstructed, `Input Harga terlihat bebas dari sticky headers (${vp.name})`);

    // ==================================================================
    // Skenario 7: Field pada tabel/baris berulang tidak valid
    // ==================================================================
    console.log(`\n--- Skenario 7: Field pada baris berulang tidak valid (${vp.name}) ---`);
    await resetToStep2Variants();
    await page.evaluate(() => {
      const mats = ProductForm.getMaterialsState();
      mats[0].name = 'Varian 1 Valid';
      mats[0].price = 45000;
      mats[0].stock = 50;

      if (mats[1]) {
        mats[1].name = 'Varian 2 Kosong';
        mats[1].price = '';
        mats[1].stock = 50;
      }
      const row1Price = document.querySelector('.variation-option-row[data-tier="tier1"][data-idx="0"] input[data-field="price"]');
      if (row1Price) row1Price.value = '45000';
      const row2Price = document.querySelector('.variation-option-row[data-tier="tier1"][data-idx="1"] input[data-field="price"]');
      if (row2Price) row2Price.value = '';
    });

    const check7 = await page.evaluate(() => {
      const res = ProductForm.canActivateTestMode();
      const target = res.targetEl;
      const row = target ? target.closest('.variation-option-row') : null;
      return {
        tagName: target?.tagName,
        field: target?.getAttribute('data-field'),
        rowIdx: row?.getAttribute('data-idx')
      };
    });
    assert(check7.tagName === 'INPUT', `Target validasi adalah INPUT langsung, bukan tabel atau card (${vp.name})`);
    assert(check7.field === 'price', `Target data-field adalah 'price' (${vp.name})`);
    assert(check7.rowIdx === '1', `Target baris adalah baris 2 (data-idx="1") yang tidak valid, bukan baris 1 (${vp.name})`);

    await triggerValidationAndDismiss();
    const m7 = await getElementVisibilityMetrics('.variation-option-row[data-tier="tier1"][data-idx="1"] input[data-field="price"]');
    assert(m7 && m7.isUnobstructed, `Input harga baris 2 terlihat sepenuhnya (${vp.name})`);
    assert(m7 && m7.isFocused, `Input harga baris 2 difokuskan (${vp.name})`);

    // ==================================================================
    // Skenario 8: Input target terletak di bagian bawah halaman
    // ==================================================================
    console.log(`\n--- Skenario 8: Input target terletak di bagian bawah halaman (${vp.name}) ---`);
    await resetToStep2Variants();
    await page.evaluate(() => {
      // Cari input di kartu bagian bawah halaman (Shipping / Others)
      const bottomInp = document.getElementById('input-weight') ||
        document.querySelector('#card-step2-shipping input') ||
        document.getElementById('toggle-shipping-enabled') ||
        document.getElementById('step2-input-sku');

      if (bottomInp) {
        ProductForm.focusAndHighlightValidationTarget(bottomInp);
      }
    });
    await page.waitForTimeout(800);

    const m8 = await getElementVisibilityMetrics('#toggle-shipping-enabled, #input-weight, #step2-input-sku');
    assert(m8 && m8.found, `Elemen input bagian bawah ditemukan (${vp.name})`);
    assert(m8 && m8.isUnobstructed, `Elemen bawah terlihat jelas dan tidak tertutup fixed footer desktop (bottom: ${Math.round(m8?.elRect.bottom)} <= footerTop: ${Math.round(m8?.footerTop)}) (${vp.name})`);

    // ==================================================================
    // Skenario 9: Popup ditutup dari mobile setelah drawer terbuka
    // ==================================================================
    if (vp.isMobile) {
      console.log(`\n--- Skenario 9: Popup ditutup dari mobile setelah drawer terbuka (${vp.name}) ---`);
      await resetToStep2Variants();
      await page.evaluate(() => {
        ProductForm.getPrimaryState().name = '';
        const inp = document.getElementById('step2-input-name');
        if (inp) inp.value = '';
      });

      // Buka drawer mobile
      await page.evaluate(() => {
        ProductForm.openMobilePreview();
      });
      await page.waitForTimeout(400);

      const isDrawerOpenBefore = await page.evaluate(() => {
        const s = document.getElementById('mobile-preview-sheet');
        return s && !s.classList.contains('translate-y-full');
      });
      assert(isDrawerOpenBefore, `Drawer mobile terbuka sebelum trigger validasi (${vp.name})`);

      // Trigger Uji Coba & OK
      await triggerValidationAndDismiss();

      const drawerStateAfter = await page.evaluate(() => {
        const s = document.getElementById('mobile-preview-sheet');
        const b = document.getElementById('mobile-preview-backdrop');
        return {
          isSheetClosed: s ? s.classList.contains('translate-y-full') : true,
          isBackdropHidden: b ? b.classList.contains('hidden') : true
        };
      });
      assert(drawerStateAfter.isSheetClosed, `Drawer mobile berhasil ditutup otomatis saat OK ditekan (${vp.name})`);
      assert(drawerStateAfter.isBackdropHidden, `Backdrop mobile ditutup (${vp.name})`);

      const m9 = await getElementVisibilityMetrics('#step2-input-name');
      assert(m9 && m9.isFocused, `Input yang tidak valid langsung difokuskan di form utama (${vp.name})`);
    }

    // ==================================================================
    // Skenario 10: Navigasi desktop dengan sidebar Preview terbuka
    // ==================================================================
    if (!vp.isMobile) {
      console.log(`\n--- Skenario 10: Navigasi desktop dengan sidebar Preview terbuka (${vp.name}) ---`);
      await resetToStep2Variants();
      await page.evaluate(() => {
        ProductForm.getPrimaryState().name = '';
        const inp = document.getElementById('step2-input-name');
        if (inp) inp.value = '';
        ProductForm.setSidebarState(true);
      });
      await page.waitForTimeout(300);

      await triggerValidationAndDismiss();

      const m10 = await getElementVisibilityMetrics('#step2-input-name');
      assert(m10 && m10.isUnobstructed, `Target terlihat jelas dengan sidebar desktop terbuka (${vp.name})`);
      assert(m10 && m10.isFocused, `Target difokuskan dengan benar di layar desktop (${vp.name})`);
    }

    // Verifikasi Console Errors
    assert(consoleErrors.length === 0, `Tidak ada JavaScript console errors selama pengujian (${vp.name})`);

    await context.close();
  }

  // ==================================================================
  // Regresi Task 2.8C: Pengujian Penutupan Drawer & Backdrop Mobile
  // ==================================================================
  console.log(`\n======================================================================`);
  console.log(`REGRESI TASK 2.8C: PENGUJIAN PENUTUPAN DRAWER & BACKDROP MOBILE`);
  console.log(`======================================================================`);

  const regContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const regPage = await regContext.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await regPage.goto(fileUrl, { waitUntil: 'load' });
  await regPage.waitForTimeout(600);

  // Setup ke Step 2
  await regPage.evaluate(() => {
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
  await regPage.waitForTimeout(600);

  // Uji Dismiss Melalui Klik Backdrop Gelap
  console.log(`\n--- Regresi Task 2.8C: Dismiss Modal Validasi Melalui Klik Backdrop Gelap ---`);
  await regPage.evaluate(() => {
    ProductForm.openMobilePreview();
  });
  await regPage.waitForTimeout(400);

  // Kosongkan nama & trigger Uji Coba
  await regPage.evaluate(() => {
    ProductForm.getPrimaryState().name = '';
    const inp = document.getElementById('step2-input-name');
    if (inp) inp.value = '';
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await regPage.waitForTimeout(300);

  // Klik backdrop modal
  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    if (root) root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await regPage.waitForTimeout(800);

  const backdropDismiss = await regPage.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const root = document.getElementById('preview-scoped-modal-root-mob');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      isRootHidden: root ? root.classList.contains('hidden') : true,
      hasHighlightRing: !!highlightedEl
    };
  });
  assert(backdropDismiss.isSheetClosed, `Drawer mobile tertutup otomatis saat modal validasi ditutup via klik backdrop`);
  assert(backdropDismiss.isBackdropHidden, `Backdrop mobile tertutup saat modal ditutup via backdrop`);
  assert(backdropDismiss.isRootHidden, `Popup validasi tertutup saat modal ditutup via backdrop`);
  assert(backdropDismiss.hasHighlightRing, `Target input mendapat highlight amber saat modal ditutup via backdrop`);

  await regContext.close();
  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`PENGUJIAN SELESAI: ${passed} PASS, ${failed} FAIL`);
  if (failed > 0) {
    console.error(`Gagal pada assertions:\n - ${errors.join('\n - ')}`);
    process.exit(1);
  } else {
    console.log(`SEMUA 10 SKENARIO PENGUJIAN DAN REGRESI TASK 2.8C BERHASIL 100%!`);
    process.exit(0);
  }
})();
