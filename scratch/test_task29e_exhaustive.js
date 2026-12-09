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

    // Bypass login dan buka Tambah Produk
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
    // SKENARIO 1: Model C Baru - 2 Footer Contoh Muncul, Ikon (!) & Teks Peringatan TIDAK Tampil
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 1: Verifikasi Model C & Ketiadaan Ikon/Teks Peringatan (${vp.name}) ---`);

    await page.evaluate((isMob) => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);
    await page.waitForTimeout(200);

    const s1Check = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const cardText = cardContainer ? cardContainer.innerText : '';

      // Dua footer contoh tetap muncul di dalam kartu
      const hasDemoF1 = cardText.includes('Tersedia berbagai Variasi');
      const hasDemoF2 = cardText.includes('Pengiriman Cepat & Aman');

      // Periksa badge pemberitahuan contoh di atas preview
      const badgeId = isMob ? 'preview-footer-sample-badge-mob' : 'preview-footer-sample-badge';
      const badgeEl = document.getElementById(badgeId);
      const badgeInDom = Boolean(badgeEl);
      const isBadgeVisible = badgeEl ? (badgeEl.offsetHeight > 0 && badgeEl.offsetWidth > 0 && !badgeEl.classList.contains('hidden')) : false;

      // Periksa area preview secara menyeluruh di luar kartu
      const outerWrapperId = isMob ? 'preview-card-outer-wrapper-mob' : 'preview-card-outer-wrapper';
      const outerWrapper = document.getElementById(outerWrapperId);
      const outerText = outerWrapper ? outerWrapper.innerText : '';
      const hasNoticeText = outerText.includes('Label Footer 1 belum diisi; pratinjau menggunakan contoh');
      const hasNoticeTextPartial = outerText.includes('pratinjau menggunakan contoh');

      // Periksa ikon tanda seru / info di luar kartu
      const infoIcons = outerWrapper ? outerWrapper.querySelectorAll('i.bi-info-circle, i.bi-exclamation-circle, i.bi-exclamation-triangle') : [];
      let visibleOuterIcons = 0;
      infoIcons.forEach(ic => {
        if (!cardContainer.contains(ic) && ic.offsetHeight > 0) visibleOuterIcons++;
      });

      return {
        hasDemoF1,
        hasDemoF2,
        badgeInDom,
        isBadgeVisible,
        hasNoticeText,
        hasNoticeTextPartial,
        visibleOuterIcons
      };
    }, vp.isMobile);

    assert(`${vp.name} - 1.1: Dua footer contoh tetap muncul pada kartu Model C baru`, s1Check.hasDemoF1 && s1Check.hasDemoF2);
    assert(`${vp.name} - 1.2: Badge pemberitahuan (#preview-footer-sample-badge) tidak ada di DOM`, !s1Check.badgeInDom);
    assert(`${vp.name} - 1.3: Badge pemberitahuan tidak terlihat`, !s1Check.isBadgeVisible);
    assert(`${vp.name} - 1.4: Teks 'pratinjau menggunakan contoh' TIDAK terlihat di atas preview`, !s1Check.hasNoticeText && !s1Check.hasNoticeTextPartial);
    assert(`${vp.name} - 1.5: Ikon (!) / info TIDAK terlihat di atas kartu preview`, s1Check.visibleOuterIcons === 0);

    // ------------------------------------------------------------------
    // SKENARIO 2: Verifikasi Kerapian Posisi Kartu (Tidak Ada Ruang Kosong Tertinggal)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 2: Kerapian Posisi Kartu & Ketiadaan Ruang Kosong (${vp.name}) ---`);

    const spacingCheck = await page.evaluate((isMob) => {
      const outerWrapperId = isMob ? 'preview-card-outer-wrapper-mob' : 'preview-card-outer-wrapper';
      const outerWrapper = document.getElementById(outerWrapperId);
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const parent = cardContainer ? cardContainer.parentElement : null;

      // Jarak antara top outerWrapper dan top cardContainer
      const outerRect = outerWrapper.getBoundingClientRect();
      const cardRect = cardContainer.getBoundingClientRect();
      const topGap = cardRect.top - outerRect.top;

      return {
        topGap,
        hasOuterWrapper: Boolean(outerWrapper),
        hasCardContainer: Boolean(cardContainer)
      };
    }, vp.isMobile);

    assert(`${vp.name} - 2.1: Kartu preview berada tepat di dalam wrapper tanpa ruang kosong bekas badge`, spacingCheck.topGap <= 1);

    // ------------------------------------------------------------------
    // SKENARIO 3: Buka Desain Kartu, Kembali ke Pratinjau (Demo Berakhir Sesuai Task 2.9B)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 3: Buka Desain Kartu & Kembali ke Pratinjau (${vp.name}) ---`);

    await page.evaluate((isMob) => {
      const designBtnId = isMob ? 'btn-step1-tab-design-mob' : 'btn-step1-tab-design';
      const designBtn = document.getElementById(designBtnId);
      if (designBtn) designBtn.click();
    }, vp.isMobile);
    await page.waitForTimeout(150);

    // Kembali ke tab Pratinjau
    await page.evaluate((isMob) => {
      const previewBtnId = isMob ? 'btn-step1-tab-preview-mob' : 'btn-step1-tab-preview';
      const previewBtn = document.getElementById(previewBtnId);
      if (previewBtn) previewBtn.click();
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);
    await page.waitForTimeout(150);

    const postDesignCheck = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const cardText = cardContainer ? cardContainer.innerText : '';
      const hasDemoF1 = cardText.includes('Tersedia berbagai Variasi');
      const hasDemoF2 = cardText.includes('Pengiriman Cepat & Aman');
      return { hasDemoF1, hasDemoF2 };
    }, vp.isMobile);

    assert(`${vp.name} - 3.1: Demo berakhir setelah seller masuk ke Desain Kartu (Footer contoh hilang)`, !postDesignCheck.hasDemoF1 && !postDesignCheck.hasDemoF2);

    // ------------------------------------------------------------------
    // SKENARIO 4: Isi Footer 1 & Footer 2 via Form Step 1 & Live Preview
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 4: Isi Footer di Step 1 & Live Preview (${vp.name}) ---`);

    await page.evaluate(() => {
      const inp1 = document.getElementById('input-card-footer-text-side');
      const inp2 = document.getElementById('input-card-footer-2-text-side');
      if (inp1) {
        inp1.value = 'Garansi Resmi 3 Tahun';
        inp1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (inp2) {
        inp2.value = 'Bisa COD & Gratis Ongkir';
        inp2.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(150);

    const livePreviewCheck = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const cardText = cardContainer ? cardContainer.innerText : '';
      const hasF1Text = cardText.includes('Garansi Resmi 3 Tahun');
      const hasF2Text = cardText.includes('Bisa COD & Gratis Ongkir');
      return { hasF1Text, hasF2Text };
    }, vp.isMobile);

    assert(`${vp.name} - 4.1: Live preview merender teks Footer 1 dari Step 1`, livePreviewCheck.hasF1Text);
    assert(`${vp.name} - 4.2: Live preview merender teks Footer 2 dari Step 1`, livePreviewCheck.hasF2Text);

    // ------------------------------------------------------------------
    // SKENARIO 5: Uji Pergantian Model A, B, dan C
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 5: Pergantian Model A, B, C (${vp.name}) ---`);

    // Ganti ke Model A
    await page.evaluate(() => {
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    // Ganti ke Model B
    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    // Ganti kembali ke Model C
    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    const modelSwitchCheck = await page.evaluate((isMob) => {
      const inp1 = document.getElementById('input-card-footer-text-side');
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const cardText = cardContainer ? cardContainer.innerText : '';
      return {
        inpVal: inp1 ? inp1.value : '',
        cardHasF1: cardText.includes('Garansi Resmi 3 Tahun')
      };
    });
    assert(`${vp.name} - 5.1: Mengganti model kartu mempertahankan nilai input footer`, modelSwitchCheck.inpVal === 'Garansi Resmi 3 Tahun');
    assert(`${vp.name} - 5.2: Live preview Model C tetap menampilkan footer seller setelah pergantian model`, modelSwitchCheck.cardHasF1);

    // ------------------------------------------------------------------
    // SKENARIO 6: Mode Edit Produk Lama
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 6: Mode Edit Produk Lama (${vp.name}) ---`);

    const mockOldProduct = {
      id: 8888,
      name: 'Produk Lama Model C',
      category: 'Elektronik',
      price: 250000,
      stock: 20,
      card_variant: 'C',
      card_footer_text: 'Toko Official Terpercaya',
      card_footer_2_text: 'Pengiriman Dari Jakarta',
      footer_badge_icon: 'shield-check',
      footer_2_badge_icon: 'truck',
      footer_bg_color: '#059669',
      footer_text_color: '#ffffff',
      footer_2_bg_color: '#0284c7',
      footer_2_text_color: '#ffffff'
    };

    await page.evaluate((payload) => {
      ProductForm.initEdit(payload.prod);
      if (payload.isMob) {
        ProductForm.openMobilePreview();
      }
      ProductForm.updateProductCardLivePreview();
    }, { prod: mockOldProduct, isMob: vp.isMobile });
    await page.waitForTimeout(200);

    const editCheck = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const cardContainer = document.querySelector(containerSel);
      const cardText = cardContainer ? cardContainer.innerText : '';
      const outerWrapperId = isMob ? 'preview-card-outer-wrapper-mob' : 'preview-card-outer-wrapper';
      const outerWrapper = document.getElementById(outerWrapperId);
      const outerText = outerWrapper ? outerWrapper.innerText : '';

      return {
        hasSavedF1: cardText.includes('Toko Official Terpercaya'),
        hasSavedF2: cardText.includes('Pengiriman Dari Jakarta'),
        hasDemoF1: cardText.includes('Tersedia berbagai Variasi'),
        hasNotice: outerText.includes('pratinjau menggunakan contoh')
      };
    }, vp.isMobile);

    assert(`${vp.name} - 6.1: Mode Edit memuat footer produk tersimpan`, editCheck.hasSavedF1 && editCheck.hasSavedF2);
    assert(`${vp.name} - 6.2: Mode Edit TIDAK memunculkan footer demo`, !editCheck.hasDemoF1);
    assert(`${vp.name} - 6.3: Mode Edit TIDAK memunculkan teks pemberitahuan contoh di atas kartu`, !editCheck.hasNotice);

    // Cek Console Errors
    assert(`${vp.name} - Bebas dari console error`, consoleErrors.length === 0, consoleErrors.join('; '));

    await page.close();
  }

  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`HASIL AKHIR PENGUJIAN TASK 2.9E: ${passCount} PASS, ${failCount} FAIL`);
  if (errors.length > 0) {
    console.log(`Errors:`);
    errors.forEach(e => console.log('  - ' + e));
  }
  console.log(`======================================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  }
})();
