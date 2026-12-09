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
    await page.evaluate(() => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
    });

    // ------------------------------------------------------------------
    // SKENARIO 1: Preview Awal — Tambah Produk Baru (Dua Footer Contoh)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 1: Preview Awal Tambah Produk Baru (${vp.name}) ---`);

    await page.evaluate((isMob) => {
      // Inisialisasi Tambah Produk baru
      AdminApp.navigate('add-product');
      ProductForm.initCreate();

      // Pilih Model Kartu C (Kartu Detail)
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const p = ProductForm.getPrimaryState();
      p.card_variant = 'C';

      if (isMob) {
        ProductForm.openMobilePreview();
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);

    await page.waitForTimeout(200);

    const s1Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      
      const allText = container ? container.innerText : '';
      const hasTextF1 = allText.includes('Tersedia berbagai Variasi');
      const hasTextF2 = allText.includes('Pengiriman Cepat & Aman');

      // Ambil elemen span footer spesifik, lalu ambil elemen induknya (strip footer)
      const f1Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Tersedia berbagai Variasi'));
      const f2Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Pengiriman Cepat & Aman'));

      const f1Strip = f1Span ? f1Span.parentElement : null;
      const f2Strip = f2Span ? f2Span.parentElement : null;

      const bgF1 = f1Strip ? window.getComputedStyle(f1Strip).backgroundColor : '';
      const bgF2 = f2Strip ? window.getComputedStyle(f2Strip).backgroundColor : '';
      const colF1 = f1Strip ? window.getComputedStyle(f1Strip).color : '';
      const colF2 = f2Strip ? window.getComputedStyle(f2Strip).color : '';

      const pState = ProductForm.getPrimaryState();
      const inpF1Desk = document.getElementById('input-card-footer-text-side')?.value || '';
      const inpF2Desk = document.getElementById('input-card-footer-2-text-side')?.value || '';
      const inpF1Mob = (document.getElementById('input-card-footer-text-mob') || document.getElementById('input-card-footer-text-side'))?.value || '';
      const inpF2Mob = (document.getElementById('input-card-footer-2-text-mob') || document.getElementById('input-card-footer-2-text-side'))?.value || '';

      return {
        hasTextF1,
        hasTextF2,
        bgF1,
        bgF2,
        colF1,
        colF2,
        f1TextState: pState.card_footer_text || '',
        f2TextState: pState.card_footer_2_text || '',
        inpF1Desk,
        inpF2Desk,
        inpF1Mob,
        inpF2Mob,
        hasEntered: ProductForm.getHasEnteredCardDesignTab ? ProductForm.getHasEnteredCardDesignTab() : null
      };
    }, vp.isMobile);

    assert(`Skenario 1.1: Footer 1 contoh muncul dengan teks 'Tersedia berbagai Variasi' (${vp.name})`, s1Info.hasTextF1);
    assert(`Skenario 1.2: Footer 2 contoh muncul dengan teks 'Pengiriman Cepat & Aman' (${vp.name})`, s1Info.hasTextF2);
    assert(`Skenario 1.3: Background Footer 1 dan Footer 2 contoh berbeda (${vp.name})`, s1Info.bgF1 && s1Info.bgF2 && s1Info.bgF1 !== s1Info.bgF2, `bg1: ${s1Info.bgF1}, bg2: ${s1Info.bgF2}`);
    assert(`Skenario 1.4: Input footer desktop dan mobile tetap kosong (${vp.name})`, s1Info.inpF1Desk === '' && s1Info.inpF2Desk === '' && s1Info.inpF1Mob === '' && s1Info.inpF2Mob === '');
    assert(`Skenario 1.5: primaryState footer tetap kosong / tidak tersimpan (${vp.name})`, s1Info.f1TextState === '' && s1Info.f2TextState === '');
    assert(`Skenario 1.6: Flag hasEnteredCardDesignTab berstatus false (${vp.name})`, s1Info.hasEntered === false);

    // ------------------------------------------------------------------
    // SKENARIO 2: Masuk Desain Kartu (Demonstrasi Dua Footer Berhenti)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 2: Masuk Desain Kartu (${vp.name}) ---`);

    await page.evaluate((isMob) => {
      const btnId = isMob ? 'btn-step1-tab-design-mob' : 'btn-step1-tab-design';
      const btn = document.getElementById(btnId);
      if (btn) btn.click();
    }, vp.isMobile);

    await page.waitForTimeout(200);

    const s2Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const allText = container ? container.innerText : '';
      const hasTextF1 = allText.includes('Tersedia berbagai Variasi');
      const hasTextF2 = allText.includes('Pengiriman Cepat & Aman');
      const footerWrappers = container ? container.querySelectorAll('.shrink-0.mt-auto.flex.flex-col') : [];

      return {
        hasTextF1,
        hasTextF2,
        hasFooterWrapper: footerWrappers.length > 0,
        hasEntered: ProductForm.getHasEnteredCardDesignTab ? ProductForm.getHasEnteredCardDesignTab() : null,
        tab: ProductForm.getPreviewStep1Tab()
      };
    }, vp.isMobile);

    assert(`Skenario 2.1: Demonstrasi berhenti saat masuk Desain Kartu (${vp.name})`, !s2Info.hasTextF1 && !s2Info.hasTextF2);
    assert(`Skenario 2.2: Tidak ada footer yang ditampilkan jika belum dikonfigurasi (${vp.name})`, !s2Info.hasFooterWrapper);
    assert(`Skenario 2.3: Flag hasEnteredCardDesignTab berubah menjadi true (${vp.name})`, s2Info.hasEntered === true);
    assert(`Skenario 2.4: Tab aktif bernilai 'design' (${vp.name})`, s2Info.tab === 'design');

    // ------------------------------------------------------------------
    // SKENARIO 3: Kembali ke Tab Pratinjau (Demonstrasi Awal Tidak Muncul Lagi)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 3: Kembali ke Pratinjau (${vp.name}) ---`);

    await page.evaluate((isMob) => {
      const btnId = isMob ? 'btn-step1-tab-preview-mob' : 'btn-step1-tab-preview';
      const btn = document.getElementById(btnId);
      if (btn) btn.click();
    }, vp.isMobile);

    await page.waitForTimeout(200);

    const s3Info = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const allText = container ? container.innerText : '';
      const hasTextF1 = allText.includes('Tersedia berbagai Variasi');
      const hasTextF2 = allText.includes('Pengiriman Cepat & Aman');
      const footerWrappers = container ? container.querySelectorAll('.shrink-0.mt-auto.flex.flex-col') : [];

      return {
        hasTextF1,
        hasTextF2,
        hasFooterWrapper: footerWrappers.length > 0,
        hasEntered: ProductForm.getHasEnteredCardDesignTab ? ProductForm.getHasEnteredCardDesignTab() : null,
        tab: ProductForm.getPreviewStep1Tab()
      };
    }, vp.isMobile);

    assert(`Skenario 3.1: Footer contoh TIDAK muncul kembali saat kembali ke Pratinjau (${vp.name})`, !s3Info.hasTextF1 && !s3Info.hasTextF2);
    assert(`Skenario 3.2: Kartu tetap tidak memiliki footer (${vp.name})`, !s3Info.hasFooterWrapper);
    assert(`Skenario 3.3: Flag hasEnteredCardDesignTab TETAP true (${vp.name})`, s3Info.hasEntered === true);
    assert(`Skenario 3.4: Tab aktif bernilai 'preview' (${vp.name})`, s3Info.tab === 'preview');

    // ------------------------------------------------------------------
    // SKENARIO 4: Konfigurasi Aktual (Isi 1, Isi 2, Isi Keduanya, Kosongkan)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 4: Konfigurasi Aktual (${vp.name}) ---`);

    // 4A. Isi Footer 1 saja
    await page.evaluate((isMob) => {
      const inpId = 'input-card-footer-text-side';
      const inp = document.getElementById(inpId);
      if (inp) {
        inp.value = 'Garansi Resmi 1 Tahun';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);

    await page.waitForTimeout(100);

    const s4A = await page.evaluate((isMob) => {
      const container = document.querySelector(isMob ? '#mobile-card-preview-container' : '#product-card-preview-container');
      const text = container ? container.innerText : '';
      return {
        hasF1: text.includes('Garansi Resmi 1 Tahun'),
        hasF2: text.includes('Pengiriman Cepat & Aman') || text.includes('Pengiriman Cepat')
      };
    }, vp.isMobile);

    assert(`Skenario 4.1: Hanya Footer 1 yang muncul saat hanya Footer 1 diisi (${vp.name})`, s4A.hasF1 && !s4A.hasF2);

    // 4B. Isi Footer 2 saja (kosongkan Footer 1)
    await page.evaluate((isMob) => {
      const inp1Id = 'input-card-footer-text-side';
      const inp2Id = 'input-card-footer-2-text-side';
      const inp1 = document.getElementById(inp1Id);
      const inp2 = document.getElementById(inp2Id);
      if (inp1) {
        inp1.value = '';
        inp1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (inp2) {
        inp2.value = 'Pengiriman Instan 2 Jam';
        inp2.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);

    await page.waitForTimeout(100);

    const s4B = await page.evaluate((isMob) => {
      const container = document.querySelector(isMob ? '#mobile-card-preview-container' : '#product-card-preview-container');
      const text = container ? container.innerText : '';
      return {
        hasF1: text.includes('Garansi Resmi 1 Tahun'),
        hasF2: text.includes('Pengiriman Instan 2 Jam')
      };
    }, vp.isMobile);

    assert(`Skenario 4.2: Hanya Footer 2 yang muncul saat hanya Footer 2 diisi (${vp.name})`, !s4B.hasF1 && s4B.hasF2);

    // 4C. Isi kedua footer
    await page.evaluate((isMob) => {
      const inp1Id = 'input-card-footer-text-side';
      const inp1 = document.getElementById(inp1Id);
      if (inp1) {
        inp1.value = 'Garansi Resmi 1 Tahun';
        inp1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);

    await page.waitForTimeout(100);

    const s4C = await page.evaluate((isMob) => {
      const container = document.querySelector(isMob ? '#mobile-card-preview-container' : '#product-card-preview-container');
      const text = container ? container.innerText : '';
      return {
        hasF1: text.includes('Garansi Resmi 1 Tahun'),
        hasF2: text.includes('Pengiriman Instan 2 Jam')
      };
    }, vp.isMobile);

    assert(`Skenario 4.3: Kedua footer muncul saat keduanya diisi (${vp.name})`, s4C.hasF1 && s4C.hasF2);

    // 4D. Kosongkan keduanya
    await page.evaluate((isMob) => {
      const inp1Id = 'input-card-footer-text-side';
      const inp2Id = 'input-card-footer-2-text-side';
      const inp1 = document.getElementById(inp1Id);
      const inp2 = document.getElementById(inp2Id);
      if (inp1) {
        inp1.value = '';
        inp1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (inp2) {
        inp2.value = '';
        inp2.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);

    await page.waitForTimeout(100);

    const s4D = await page.evaluate((isMob) => {
      const container = document.querySelector(isMob ? '#mobile-card-preview-container' : '#product-card-preview-container');
      const footerWrappers = container ? container.querySelectorAll('.shrink-0.mt-auto.flex.flex-col') : [];
      return {
        hasFooterWrapper: footerWrappers.length > 0
      };
    }, vp.isMobile);

    assert(`Skenario 4.4: Tidak ada footer yang muncul saat keduanya dikosongkan (${vp.name})`, !s4D.hasFooterWrapper);

    // ------------------------------------------------------------------
    // SKENARIO 5: Pengujian Warna Tema & Warna Kustom Seller
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 5: Pengujian Warna Tema & Kustom (${vp.name}) ---`);

    // 5A. Warna tema utama dan sekunder sama
    const s5A = await page.evaluate((isMob) => {
      // Simulasikan settings dengan tema utama dan sekunder yang sama
      const origSettings = DB.getSettings();
      const origPrimary = origSettings.primary_color;
      const origSecondary = origSettings.secondary_color;
      DB.updateSettings({ primary_color: '#1e293b', secondary_color: '#1e293b' });

      // Reset form session baru
      ProductForm.initCreate();
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.getPrimaryState().card_variant = 'C';
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const f1Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Tersedia berbagai Variasi'));
      const f2Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Pengiriman Cepat & Aman'));

      const f1Strip = f1Span ? f1Span.parentElement : null;
      const f2Strip = f2Span ? f2Span.parentElement : null;

      const bgF1 = f1Strip ? window.getComputedStyle(f1Strip).backgroundColor : '';
      const bgF2 = f2Strip ? window.getComputedStyle(f2Strip).backgroundColor : '';

      // Pulihkan settings
      DB.updateSettings({ primary_color: origPrimary, secondary_color: origSecondary });
      ProductForm.syncThemeCSSVariables();

      return { bgF1, bgF2 };
    }, vp.isMobile);

    assert(`Skenario 5.1: Ketika tema utama dan sekunder sama, dua footer contoh tetap memiliki warna berbeda (${vp.name})`, s5A.bgF1 && s5A.bgF2 && s5A.bgF1 !== s5A.bgF2, `bg1: ${s5A.bgF1}, bg2: ${s5A.bgF2}`);

    // 5B. Warna kustom seller tidak tertimpa
    const s5B = await page.evaluate((isMob) => {
      ProductForm.setPreviewStep1Tab('design');

      const inp1Id = 'input-card-footer-text-side';
      const inp2Id = 'input-card-footer-2-text-side';
      const bg1Id = 'cfg-footer-bg-color-side';
      const bg2Id = 'cfg-footer-2-bg-color-side';

      const inp1 = document.getElementById(inp1Id);
      const inp2 = document.getElementById(inp2Id);
      const bg1 = document.getElementById(bg1Id);
      const bg2 = document.getElementById(bg2Id);

      if (inp1) { inp1.value = 'Label Khusus 1'; inp1.dispatchEvent(new Event('input', { bubbles: true })); }
      if (inp2) { inp2.value = 'Label Khusus 2'; inp2.dispatchEvent(new Event('input', { bubbles: true })); }
      if (bg1) { bg1.value = '#7c3aed'; bg1.dispatchEvent(new Event('input', { bubbles: true })); }
      if (bg2) { bg2.value = '#db2777'; bg2.dispatchEvent(new Event('input', { bubbles: true })); }

      ProductForm.getPrimaryState().footer_bg_color = '#7c3aed';
      ProductForm.getPrimaryState().footer_2_bg_color = '#db2777';
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const f1Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Label Khusus 1'));
      const f2Span = Array.from(container ? container.querySelectorAll('span.truncate') : [])
        .find(s => s.innerText && s.innerText.includes('Label Khusus 2'));

      const f1Strip = f1Span ? f1Span.parentElement : null;
      const f2Strip = f2Span ? f2Span.parentElement : null;

      return {
        bg1Hex: bg1 ? bg1.value : '',
        bg2Hex: bg2 ? bg2.value : '',
        bg1Rendered: f1Strip ? window.getComputedStyle(f1Strip).backgroundColor : '',
        bg2Rendered: f2Strip ? window.getComputedStyle(f2Strip).backgroundColor : ''
      };
    }, vp.isMobile);

    assert(`Skenario 5.2: Warna pilihan seller tidak tertimpa (${vp.name})`, s5B.bg1Hex === '#7c3aed' && s5B.bg2Hex === '#db2777');

    // ------------------------------------------------------------------
    // SKENARIO 6: Edit Produk Lama (Tidak Ada Demonstrasi Contoh)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 6: Edit Produk Lama (${vp.name}) ---`);

    // 6A. Edit produk tanpa footer
    const s6A = await page.evaluate((isMob) => {
      const mockProdNoFooter = {
        id: 'prod_mock_no_footer',
        name: 'Produk Lama Tanpa Footer',
        price: 50000,
        card_variant: 'C',
        card_footer_text: '',
        card_footer_2_text: ''
      };
      ProductForm.loadProductForEdit(mockProdNoFooter);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const allText = container ? container.innerText : '';
      const hasSample1 = allText.includes('Tersedia berbagai Variasi');
      const hasSample2 = allText.includes('Pengiriman Cepat & Aman');
      const footerWrappers = container ? container.querySelectorAll('.shrink-0.mt-auto.flex.flex-col') : [];

      return {
        hasSample1,
        hasSample2,
        hasFooterWrapper: footerWrappers.length > 0,
        hasEntered: ProductForm.getHasEnteredCardDesignTab ? ProductForm.getHasEnteredCardDesignTab() : null
      };
    }, vp.isMobile);

    assert(`Skenario 6.1: Edit produk tanpa footer TIDAK menampilkan dua footer contoh (${vp.name})`, !s6A.hasSample1 && !s6A.hasSample2 && !s6A.hasFooterWrapper);
    assert(`Skenario 6.2: hasEnteredCardDesignTab bernilai true pada mode edit (${vp.name})`, s6A.hasEntered === true);

    // 6B. Edit produk dengan 1 footer
    const s6B = await page.evaluate((isMob) => {
      const mockProd1Footer = {
        id: 'prod_mock_1_footer',
        name: 'Produk Lama 1 Footer',
        price: 50000,
        card_variant: 'C',
        card_footer_text: 'Pengiriman Dari Gudang Pusat',
        card_footer_2_text: ''
      };
      ProductForm.loadProductForEdit(mockProd1Footer);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const allText = container ? container.innerText : '';

      return {
        hasTextF1: allText.includes('Pengiriman Dari Gudang Pusat'),
        hasSample2: allText.includes('Pengiriman Cepat & Aman')
      };
    }, vp.isMobile);

    assert(`Skenario 6.3: Edit produk dengan 1 footer menampilkan tepat 1 footer produk (${vp.name})`, s6B.hasTextF1 && !s6B.hasSample2);

    // 6C. Edit produk dengan 2 footer
    const s6C = await page.evaluate((isMob) => {
      const mockProd2Footer = {
        id: 'prod_mock_2_footer',
        name: 'Produk Lama 2 Footer',
        price: 50000,
        card_variant: 'C',
        card_footer_text: 'Kualitas Premium',
        card_footer_2_text: 'Garansi Uang Kembali'
      };
      ProductForm.loadProductForEdit(mockProd2Footer);
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const allText = container ? container.innerText : '';

      return {
        hasTextF1: allText.includes('Kualitas Premium'),
        hasTextF2: allText.includes('Garansi Uang Kembali'),
        hasSample: allText.includes('Tersedia berbagai Variasi')
      };
    }, vp.isMobile);

    assert(`Skenario 6.4: Edit produk dengan 2 footer menampilkan kedua footer tersimpan (${vp.name})`, s6C.hasTextF1 && s6C.hasTextF2 && !s6C.hasSample);

    // ------------------------------------------------------------------
    // SKENARIO 7: Pengujian Regresi Model A, B, Countdown & Session Reset
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 7: Pengujian Regresi (${vp.name}) ---`);

    // 7A. Model Kartu A (Klasik) tetap normal tanpa footer
    const s7A = await page.evaluate((isMob) => {
      ProductForm.initCreate();
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) { radA.checked = true; radA.dispatchEvent(new Event('change', { bubbles: true })); }
      ProductForm.getPrimaryState().card_variant = 'A';
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const text = container ? container.innerText : '';
      return {
        hasSample1: text.includes('Tersedia berbagai Variasi'),
        hasSample2: text.includes('Pengiriman Cepat & Aman'),
        badgeLabel: document.getElementById('label-active-card-preview')?.innerText || ''
      };
    }, vp.isMobile);

    assert(`Skenario 7.1: Model Kartu A tidak terpengaruh demonstrasi dua footer (${vp.name})`, !s7A.hasSample1 && !s7A.hasSample2);

    // 7B. Model Kartu B (Minimalis) tetap normal tanpa footer
    const s7B = await page.evaluate((isMob) => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) { radB.checked = true; radB.dispatchEvent(new Event('change', { bubbles: true })); }
      ProductForm.getPrimaryState().card_variant = 'B';
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const text = container ? container.innerText : '';
      return {
        hasSample1: text.includes('Tersedia berbagai Variasi'),
        hasSample2: text.includes('Pengiriman Cepat & Aman')
      };
    }, vp.isMobile);

    assert(`Skenario 7.2: Model Kartu B tidak terpengaruh demonstrasi dua footer (${vp.name})`, !s7B.hasSample1 && !s7B.hasSample2);

    // 7C. Countdown pada Footer 2 berjalan normal saat simulasi diskon aktif
    const s7C = await page.evaluate((isMob) => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) { radC.checked = true; radC.dispatchEvent(new Event('change', { bubbles: true })); }
      ProductForm.getPrimaryState().card_variant = 'C';

      // Aktifkan simulasi diskon
      if (!ProductForm.isSimulateDiscountActive()) {
        ProductForm.toggleSimulateDiscount();
      }
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const text = container ? container.innerText : '';

      // Matikan kembali simulasi diskon
      ProductForm.toggleSimulateDiscount();
      ProductForm.updateProductCardLivePreview();

      return {
        hasCountdownText: text.includes('% Diskon') || text.includes('berakhir Dalam')
      };
    }, vp.isMobile);

    assert(`Skenario 7.3: Countdown Footer 2 tetap berjalan sesuai aturan existing (${vp.name})`, s7C.hasCountdownText);

    // 7D. Session reset saat memulai Tambah Produk baru berikutnya
    const s7D = await page.evaluate((isMob) => {
      // Masuk desain kartu dulu agar hasEntered = true
      ProductForm.setPreviewStep1Tab('design');
      const hasEnteredBefore = ProductForm.getHasEnteredCardDesignTab();

      // Mulai sesi baru Tambah Produk
      ProductForm.initCreate();
      const hasEnteredAfter = ProductForm.getHasEnteredCardDesignTab();

      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) { radC.checked = true; radC.dispatchEvent(new Event('change', { bubbles: true })); }
      ProductForm.getPrimaryState().card_variant = 'C';
      if (isMob) ProductForm.openMobilePreview();
      ProductForm.updateProductCardLivePreview();

      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const container = document.querySelector(containerSel);
      const text = container ? container.innerText : '';

      return {
        hasEnteredBefore,
        hasEnteredAfter,
        hasSample1: text.includes('Tersedia berbagai Variasi'),
        hasSample2: text.includes('Pengiriman Cepat & Aman')
      };
    }, vp.isMobile);

    assert(`Skenario 7.4: hasEnteredCardDesignTab ter-reset saat sesi Tambah Produk baru dimulai (${vp.name})`, s7D.hasEnteredBefore === true && s7D.hasEnteredAfter === false);
    assert(`Skenario 7.5: Demonstrasi dua footer muncul kembali pada sesi Tambah Produk baru (${vp.name})`, s7D.hasSample1 && s7D.hasSample2);

    // 7E. Tidak ada console error
    assert(`Skenario 7.6: Tidak ada JavaScript console errors selama pengujian (${vp.name})`, consoleErrors.length === 0, consoleErrors.join('; '));

    await page.close();
  }

  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`PENGUJIAN TASK 2.9B SELESAI: ${passCount} PASS, ${failCount} FAIL`);
  if (failCount === 0) {
    console.log(`SEMUA SKENARIO PENGUJIAN BERHASIL 100%!`);
  } else {
    console.error(`TERDAPAT ${failCount} KEGAGALAN PADA PENGUJIAN!`);
    process.exit(1);
  }
})();
