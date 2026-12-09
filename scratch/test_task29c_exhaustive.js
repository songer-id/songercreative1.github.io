const { chromium } = require('playwright');
const path = require('path');

let passCount = 0;
let failCount = 0;
const errors = [];

function assert(desc, condition, details = '') {
  if (condition) {
    console.log(`  [PASS] ${desc}`);
    passCount++;
  } else {
    console.error(`  [FAIL] ${desc} ${details ? '- ' + details : ''}`);
    failCount++;
    errors.push(`${desc} ${details ? '- ' + details : ''}`);
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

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

    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('Failed to load resource') && !text.includes('net::ERR_FILE_NOT_FOUND')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);

    // Setup awal: Login bypass dan navigasi ke Tambah Produk Baru
    await page.evaluate((isMob) => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
      AdminApp.navigate('add-product');
      ProductForm.initCreate();
      if (isMob) {
        ProductForm.openMobilePreview();
      }
    }, vp.isMobile);
    await page.waitForTimeout(300);

    // ------------------------------------------------------------------
    // SKENARIO 1: Tambah produk baru -> seluruh model kartu (A, B, C) default 0px
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 1: Default 0px pada Tambah Produk Baru (${vp.name}) ---`);

    for (const vCode of ['A', 'B', 'C']) {
      await page.evaluate((code) => {
        const rad = document.querySelector(`input[name="card_variant_radio"][value="${code}"]`);
        if (rad) {
          rad.checked = true;
          rad.dispatchEvent(new Event('change', { bubbles: true }));
        }
        ProductForm.getPrimaryState().card_variant = code;
        ProductForm.updateProductCardLivePreview();
      }, vCode);
      await page.waitForTimeout(100);

      const radiusInfo = await page.evaluate((isMob) => {
        const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
        const container = document.querySelector(containerSel);
        const cardEl = container?.querySelector('.group');
        const cardStyleRadius = cardEl?.style?.borderRadius || '';
        const computedRadius = cardEl ? window.getComputedStyle(cardEl).borderRadius : '';

        const inpDesk = document.getElementById('cfg-border-radius')?.value;
        const inpMob = document.getElementById('cfg-border-radius-mob')?.value;
        const lblDesk = document.getElementById('lbl-border-radius')?.textContent?.trim();
        const lblMob = document.getElementById('lbl-border-radius-mob')?.textContent?.trim();

        return {
          cardFound: Boolean(cardEl),
          cardStyleRadius,
          computedRadius,
          inpDesk,
          inpMob,
          lblDesk,
          lblMob
        };
      }, vp.isMobile);

      assert(
        `Skenario 1.${vCode}: Model ${vCode} merender kartu dengan style radius 0px (${vp.name})`,
        radiusInfo.cardFound && radiusInfo.cardStyleRadius === '0px',
        `styleRadius: ${radiusInfo.cardStyleRadius}`
      );
      assert(
        `Skenario 1.${vCode}-computed: Model ${vCode} computed radius 0px (${vp.name})`,
        radiusInfo.computedRadius === '0px',
        `computedRadius: ${radiusInfo.computedRadius}`
      );
      assert(
        `Skenario 1.${vCode}-dropdown: Dropdown radius menampilkan 0 px (${vp.name})`,
        radiusInfo.lblDesk === '0 px' && radiusInfo.lblMob === '0 px' && radiusInfo.inpDesk === '0' && radiusInfo.inpMob === '0',
        `desk: ${radiusInfo.lblDesk} (${radiusInfo.inpDesk}), mob: ${radiusInfo.lblMob} (${radiusInfo.inpMob})`
      );
    }

    // ------------------------------------------------------------------
    // SKENARIO 2: Pilih radius 4px -> Preview langsung berubah (real-time)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 2: Pilih Radius 4px & Real-Time Preview (${vp.name}) ---`);

    await page.evaluate(() => {
      ProductForm.setPreviewStep1Tab('design');
      ProductForm.selectCardPresetOption('border-radius', 4);
    });
    await page.waitForTimeout(200);

    const radius4Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const cardEl = container?.querySelector('.group');
      const cardStyleRadius = cardEl?.style?.borderRadius || '';
      const computedRadius = cardEl ? window.getComputedStyle(cardEl).borderRadius : '';
      const inpDesk = document.getElementById('cfg-border-radius')?.value;
      const inpMob = document.getElementById('cfg-border-radius-mob')?.value;
      const lblDesk = document.getElementById('lbl-border-radius')?.textContent?.trim();
      const lblMob = document.getElementById('lbl-border-radius-mob')?.textContent?.trim();
      const stateRadius = ProductForm.getPrimaryState()?.card_config?.border_radius;

      return {
        cardStyleRadius,
        computedRadius,
        inpDesk,
        inpMob,
        lblDesk,
        lblMob,
        stateRadius
      };
    }, vp.isMobile);

    assert(
      `Skenario 2.1: Card style radius berubah real-time menjadi 4px (${vp.name})`,
      radius4Info.cardStyleRadius === '4px',
      `styleRadius: ${radius4Info.cardStyleRadius}`
    );
    assert(
      `Skenario 2.2: Computed radius bernilai 4px (${vp.name})`,
      radius4Info.computedRadius === '4px',
      `computedRadius: ${radius4Info.computedRadius}`
    );
    assert(
      `Skenario 2.3: Kontrol dropdown ter-update ke 4 px di desktop dan mobile (${vp.name})`,
      radius4Info.lblDesk === '4 px' && radius4Info.lblMob === '4 px' && radius4Info.inpDesk === '4' && radius4Info.inpMob === '4',
      `desk: ${radius4Info.lblDesk}, mob: ${radius4Info.lblMob}`
    );
    assert(
      `Skenario 2.4: primaryState.card_config.border_radius bernilai '4px' (${vp.name})`,
      radius4Info.stateRadius === '4px',
      `state: ${radius4Info.stateRadius}`
    );

    // ------------------------------------------------------------------
    // SKENARIO 3: Simpan produk dengan radius 4px -> buka kembali tetap 4px
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 3: Simpan & Buka Kembali Produk 4px (${vp.name}) ---`);

    const savedProdId = await page.evaluate(() => {
      const ps = ProductForm.getPrimaryState();
      ps.name = 'Produk Uji Radius 4px';
      ps.product_type = 'physical';
      ps.category_id = DB.getCategories()[0]?.id || 'cat-1';
      ps.images = ['data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/></svg>'];

      ProductForm.handleSaveCardDesign();

      const created = DB.createProduct({
        ...ps,
        card_config: ps.card_config
      });
      return created.id;
    });

    await page.evaluate(({ id, isMob }) => {
      ProductForm.initCreate(); // Reset
      ProductForm.initEdit(id);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();
    }, { id: savedProdId, isMob: vp.isMobile });
    await page.waitForTimeout(200);

    const reloaded4Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const cardEl = container?.querySelector('.group');
      const cardStyleRadius = cardEl?.style?.borderRadius || '';
      const computedRadius = cardEl ? window.getComputedStyle(cardEl).borderRadius : '';
      const inpDesk = document.getElementById('cfg-border-radius')?.value;
      const inpMob = document.getElementById('cfg-border-radius-mob')?.value;
      const lblDesk = document.getElementById('lbl-border-radius')?.textContent?.trim();
      const lblMob = document.getElementById('lbl-border-radius-mob')?.textContent?.trim();
      const stateRadius = ProductForm.getPrimaryState()?.card_config?.border_radius;

      return {
        cardStyleRadius,
        computedRadius,
        inpDesk,
        inpMob,
        lblDesk,
        lblMob,
        stateRadius
      };
    }, vp.isMobile);

    assert(
      `Skenario 3.1: Produk yang disimpan dengan 4px memuat style radius 4px (${vp.name})`,
      reloaded4Info.cardStyleRadius === '4px',
      `styleRadius: ${reloaded4Info.cardStyleRadius}`
    );
    assert(
      `Skenario 3.2: Dropdown memuat nilai 4 px (${vp.name})`,
      reloaded4Info.lblDesk === '4 px' && reloaded4Info.lblMob === '4 px' && reloaded4Info.inpDesk === '4',
      `desk: ${reloaded4Info.lblDesk}, mob: ${reloaded4Info.lblMob}`
    );

    // ------------------------------------------------------------------
    // SKENARIO 4: Uji seluruh opsi radius existing (0, 8, 16, 24 px)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 4: Uji Seluruh Opsi Radius (${vp.name}) ---`);

    for (const testRad of [0, 8, 16, 24]) {
      await page.evaluate((val) => {
        ProductForm.selectCardPresetOption('border-radius', val);
      }, testRad);
      await page.waitForTimeout(100);

      const radCheck = await page.evaluate(({ isMob, expected }) => {
        const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
        const container = document.querySelector(containerSel);
        const cardEl = container?.querySelector('.group');
        const cardStyleRadius = cardEl?.style?.borderRadius || '';
        const computedRadius = cardEl ? window.getComputedStyle(cardEl).borderRadius : '';
        const inpDesk = document.getElementById('cfg-border-radius')?.value;
        const lblDesk = document.getElementById('lbl-border-radius')?.textContent?.trim();

        return {
          cardStyleRadius,
          computedRadius,
          inpDesk,
          lblDesk,
          expectedStr: `${expected}px`,
          expectedLabel: `${expected} px`
        };
      }, { isMob: vp.isMobile, expected: testRad });

      assert(
        `Skenario 4.${testRad}: Opsi ${testRad}px diterapkan pada preview (${vp.name})`,
        radCheck.cardStyleRadius === radCheck.expectedStr,
        `expected: ${radCheck.expectedStr}, got: ${radCheck.cardStyleRadius}`
      );
      assert(
        `Skenario 4.${testRad}-lbl: Label dropdown adalah '${radCheck.expectedLabel}' (${vp.name})`,
        radCheck.lblDesk === radCheck.expectedLabel && radCheck.inpDesk === String(testRad),
        `label: ${radCheck.lblDesk}, input: ${radCheck.inpDesk}`
      );
    }

    // ------------------------------------------------------------------
    // SKENARIO 5: Edit produk lama dengan nilai radius tersimpan (misal 16px) -> tidak berubah
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 5: Edit Produk Lama dengan Radius Tersimpan (${vp.name}) ---`);

    const oldProd16Id = await page.evaluate(() => {
      const prod = DB.createProduct({
        name: 'Produk Lama Radius 16px',
        product_type: 'physical',
        category_id: DB.getCategories()[0]?.id || 'cat-1',
        card_variant: 'A',
        card_config: {
          border_radius: '16px',
          bg_color: '#ffffff'
        }
      });
      return prod.id;
    });

    await page.evaluate(({ id, isMob }) => {
      ProductForm.initCreate();
      ProductForm.initEdit(id);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();
    }, { id: oldProd16Id, isMob: vp.isMobile });
    await page.waitForTimeout(200);

    const old16Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const cardEl = container?.querySelector('.group');
      const styleRadius = cardEl?.style?.borderRadius;
      const inp = document.getElementById('cfg-border-radius')?.value;
      const lbl = document.getElementById('lbl-border-radius')?.textContent?.trim();
      return { styleRadius, inp, lbl };
    }, vp.isMobile);

    assert(
      `Skenario 5.1: Produk lama dengan radius 16px tetap mempertahankan 16px (${vp.name})`,
      old16Info.styleRadius === '16px' && old16Info.inp === '16' && old16Info.lbl === '16 px',
      `style: ${old16Info.styleRadius}, inp: ${old16Info.inp}, lbl: ${old16Info.lbl}`
    );

    // ------------------------------------------------------------------
    // SKENARIO 6: Edit produk lama tanpa nilai radius -> tampil 0px
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 6: Edit Produk Lama Tanpa Nilai Radius (${vp.name}) ---`);

    const oldProdNoRadId = await page.evaluate(() => {
      const prod = DB.createProduct({
        name: 'Produk Lama Tanpa Radius',
        product_type: 'physical',
        category_id: DB.getCategories()[0]?.id || 'cat-1',
        card_variant: 'B',
        card_config: null
      });
      return prod.id;
    });

    await page.evaluate(({ id, isMob }) => {
      ProductForm.initCreate();
      ProductForm.initEdit(id);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();
    }, { id: oldProdNoRadId, isMob: vp.isMobile });
    await page.waitForTimeout(200);

    const noRadInfo = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const cardEl = container?.querySelector('.group');
      const styleRadius = cardEl?.style?.borderRadius;
      const inp = document.getElementById('cfg-border-radius')?.value;
      const lbl = document.getElementById('lbl-border-radius')?.textContent?.trim();
      return { styleRadius, inp, lbl };
    }, vp.isMobile);

    assert(
      `Skenario 6.1: Produk lama tanpa radius tampil 0px (${vp.name})`,
      noRadInfo.styleRadius === '0px' && noRadInfo.inp === '0' && noRadInfo.lbl === '0 px',
      `style: ${noRadInfo.styleRadius}, inp: ${noRadInfo.inp}, lbl: ${noRadInfo.lbl}`
    );

    // ------------------------------------------------------------------
    // SKENARIO 7: Uji Model A, B, dan C dengan radius 4px
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 7: Uji Model A, B, dan C (${vp.name}) ---`);

    for (const vCode of ['A', 'B', 'C']) {
      await page.evaluate((code) => {
        const rad = document.querySelector(`input[name="card_variant_radio"][value="${code}"]`);
        if (rad) {
          rad.checked = true;
          rad.dispatchEvent(new Event('change', { bubbles: true }));
        }
        ProductForm.getPrimaryState().card_variant = code;
        ProductForm.selectCardPresetOption('border-radius', 4);
        ProductForm.updateProductCardLivePreview();
      }, vCode);
      await page.waitForTimeout(100);

      const vRad = await page.evaluate((isMob) => {
        const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
        const container = document.querySelector(containerSel);
        const cardEl = container?.querySelector('.group');
        return cardEl?.style?.borderRadius;
      }, vp.isMobile);

      assert(
        `Skenario 7.${vCode}: Model ${vCode} merender radius 4px dengan tepat (${vp.name})`,
        vRad === '4px',
        `styleRadius: ${vRad}`
      );
    }

    // ------------------------------------------------------------------
    // SKENARIO 8: Sinkronisasi Desktop & Mobile
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 8: Sinkronisasi Desktop & Mobile (${vp.name}) ---`);

    await page.evaluate(() => {
      ProductForm.selectCardPresetOption('border-radius', 8);
    });
    await page.waitForTimeout(100);

    const syncInfo = await page.evaluate(() => {
      const inpDesk = document.getElementById('cfg-border-radius')?.value;
      const inpMob = document.getElementById('cfg-border-radius-mob')?.value;
      const lblDesk = document.getElementById('lbl-border-radius')?.textContent?.trim();
      const lblMob = document.getElementById('lbl-border-radius-mob')?.textContent?.trim();
      return { inpDesk, inpMob, lblDesk, lblMob };
    });

    assert(
      `Skenario 8.1: Nilai desktop dan mobile tersinkronisasi 8px (${vp.name})`,
      syncInfo.inpDesk === '8' && syncInfo.inpMob === '8' && syncInfo.lblDesk === '8 px' && syncInfo.lblMob === '8 px',
      `desk: ${syncInfo.lblDesk} (${syncInfo.inpDesk}), mob: ${syncInfo.lblMob} (${syncInfo.inpMob})`
    );

    // ------------------------------------------------------------------
    // SKENARIO 9: Uji Pergantian Model Kartu
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 9: Uji Pergantian Model Kartu (${vp.name}) ---`);

    await page.evaluate(() => {
      ProductForm.resetDraft();
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = 'A';
      ProductForm.updateProductCardLivePreview();
    });
    await page.waitForTimeout(100);

    const switch1 = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      return document.querySelector(containerSel)?.querySelector('.group')?.style?.borderRadius;
    }, vp.isMobile);

    assert(
      `Skenario 9.1: Reset -> Model A awal adalah 0px (${vp.name})`,
      switch1 === '0px',
      `got: ${switch1}`
    );

    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = 'B';
      ProductForm.updateProductCardLivePreview();
    });
    await page.waitForTimeout(100);

    const switch2 = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      return document.querySelector(containerSel)?.querySelector('.group')?.style?.borderRadius;
    }, vp.isMobile);

    assert(
      `Skenario 9.2: Ganti ke Model B tetap mempertahankan default 0px (${vp.name})`,
      switch2 === '0px',
      `got: ${switch2}`
    );

    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = 'C';
      ProductForm.updateProductCardLivePreview();
    });
    await page.waitForTimeout(100);

    const switch3 = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      return document.querySelector(containerSel)?.querySelector('.group')?.style?.borderRadius;
    }, vp.isMobile);

    assert(
      `Skenario 9.3: Ganti ke Model C tetap mempertahankan default 0px (${vp.name})`,
      switch3 === '0px',
      `got: ${switch3}`
    );

    // ------------------------------------------------------------------
    // SKENARIO 10: Perpindahan Step 1 & Step 2 tidak mengubah nilai radius
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 10: Navigasi Step 1 <-> Step 2 (${vp.name}) ---`);

    await page.evaluate(({ isMob }) => {
      const prod = DB.createProduct({
        name: 'Produk Uji Navigasi Step Valid',
        product_type: 'physical',
        category_id: DB.getCategories()[0]?.id || 'cat-1',
        card_variant: 'A',
        show_badge: true,
        custom_labels: ['Best Seller'],
        images: ['data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/></svg>'],
        card_config: {
          border_radius: '4px',
          bg_color: '#ffffff'
        }
      });
      ProductForm.initCreate();
      AdminApp.navigate('edit-product', prod.id);
      const l1 = document.getElementById('input-custom-label-1');
      if (l1) l1.value = 'Best Seller';
      ProductForm.getPrimaryState().custom_labels = ['Best Seller'];
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.goToStep(2);
    }, { isMob: vp.isMobile });
    await page.waitForTimeout(200);

    const step2Check = await page.evaluate(() => {
      const curStep = ProductForm.getCurrentStep();
      const stateRadius = ProductForm.getPrimaryState()?.card_config?.border_radius;
      return { curStep, stateRadius };
    });

    assert(
      `Skenario 10.1: Berhasil pindah ke Step 2 dan radius tersimpan tetap '4px' (${vp.name})`,
      step2Check.curStep === 2 && step2Check.stateRadius === '4px',
      `step: ${step2Check.curStep}, radius: ${step2Check.stateRadius}`
    );

    await page.evaluate(() => {
      ProductForm.goToStep(1);
      ProductForm.updateProductCardLivePreview();
    });
    await page.waitForTimeout(200);

    const step1ReturnCheck = await page.evaluate((isMob) => {
      const curStep = ProductForm.getCurrentStep();
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const cardEl = container?.querySelector('.group');
      const cardStyleRadius = cardEl?.style?.borderRadius || '';
      const inp = document.getElementById('cfg-border-radius')?.value;
      const lbl = document.getElementById('lbl-border-radius')?.textContent?.trim();

      return { curStep, cardStyleRadius, inp, lbl };
    }, vp.isMobile);

    assert(
      `Skenario 10.2: Kembali ke Step 1, radius kartu tetap '4px' dan dropdown tetap '4 px' (${vp.name})`,
      step1ReturnCheck.curStep === 1 && step1ReturnCheck.cardStyleRadius === '4px' && step1ReturnCheck.lbl === '4 px',
      `step: ${step1ReturnCheck.curStep}, style: ${step1ReturnCheck.cardStyleRadius}, lbl: ${step1ReturnCheck.lbl}`
    );

    // ------------------------------------------------------------------
    // Console Error Check
    // ------------------------------------------------------------------
    assert(
      `Console Errors: Tidak ada console error selama pengujian (${vp.name})`,
      consoleErrors.length === 0,
      consoleErrors.join(' | ')
    );

    await page.close();
  }

  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`PENGUJIAN TASK 2.9C SELESAI: ${passCount} PASS, ${failCount} FAIL`);
  if (failCount === 0) {
    console.log(`SEMUA SKENARIO PENGUJIAN BERHASIL 100%!`);
  } else {
    console.error(`TERDAPAT ${failCount} KEGAGALAN:`);
    errors.forEach(err => console.error(` - ${err}`));
    process.exit(1);
  }
})();
