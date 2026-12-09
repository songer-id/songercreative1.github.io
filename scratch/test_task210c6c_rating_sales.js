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
    errors.push(desc + (details ? ' (' + details + ')' : ''));
    failCount++;
  }
}

(async () => {
  console.log('=== TEST SUITE TASK 2.10C-6C: PEMINDAHAN RATING & TEKS TERJUAL KE CARD 2 STEP 1 ===\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

  try {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);

    // Navigasi ke Form Tambah Produk (Step 1)
    await page.evaluate(() => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
      AdminApp.navigate('create-product');
    });
    await page.waitForTimeout(400);

    // =========================================================================
    // 1. STRUKTUR DOM DI CARD 2 STEP 1 & BEBAS DARI KONTROL GANDA
    // =========================================================================
    console.log('--- 1. STRUKTUR DOM CARD 2 & BEBAS DUPLIKASI ---');

    const card2 = await page.$('#card-step1-card-info');
    assert('1.1 Card 2 (#card-step1-card-info) ditemukan di DOM', !!card2);

    const ratingSec = await page.$('#card-step1-card-info #section-step1-card-rating');
    assert('1.2 Section Rating (#section-step1-card-rating) ada di dalam Card 2', !!ratingSec);

    const salesSec = await page.$('#card-step1-card-info #section-step1-card-sales');
    assert('1.3 Section Terjual (#section-step1-card-sales) ada di dalam Card 2', !!salesSec);

    // Verifikasi urutan dalam Card 2
    const orderCheck = await page.evaluate(() => {
      const card = document.getElementById('card-step1-card-info');
      if (!card) return null;
      const labels = card.querySelector('#section-step1-input6-labels');
      const footers = card.querySelector('#section-step1-input7-footers');
      const rating = card.querySelector('#section-step1-card-rating');
      const sales = card.querySelector('#section-step1-card-sales');
      const infoP = card.querySelector('p.pt-3');

      return {
        hasLabels: !!labels,
        hasFooters: !!footers,
        hasRating: !!rating,
        hasSales: !!sales,
        hasInfoP: !!infoP,
        labelsBeforeRating: labels && rating && (labels.compareDocumentPosition(rating) & Node.DOCUMENT_POSITION_FOLLOWING),
        footersBeforeRating: footers && rating && (footers.compareDocumentPosition(rating) & Node.DOCUMENT_POSITION_FOLLOWING),
        ratingBeforeSales: rating && sales && (rating.compareDocumentPosition(sales) & Node.DOCUMENT_POSITION_FOLLOWING),
        salesBeforeInfoP: sales && infoP && (sales.compareDocumentPosition(infoP) & Node.DOCUMENT_POSITION_FOLLOWING)
      };
    });

    assert('1.4 Urutan Card 2: Label Khusus sebelum Rating', !!orderCheck.labelsBeforeRating);
    assert('1.5 Urutan Card 2: Footer Kartu sebelum Rating', !!orderCheck.footersBeforeRating);
    assert('1.6 Urutan Card 2: Rating sebelum Terjual', !!orderCheck.ratingBeforeSales);
    assert('1.7 Urutan Card 2: Terjual sebelum Keterangan Tab Desain Kartu', !!orderCheck.salesBeforeInfoP);

    // Verifikasi Tab Desain Kartu tidak memiliki kontrol Rating/Terjual ganda
    const duplicateCheck = await page.evaluate(() => {
      const textInfoDesk = document.getElementById('accordion-body-text-info');
      const textInfoMob = document.getElementById('accordion-body-text-info-mob');
      return {
        deskHasRating: !!textInfoDesk?.querySelector('#cfg-show-rating'),
        deskHasSales: !!textInfoDesk?.querySelector('#cfg-show-sales'),
        deskHasRatingBtn: !!textInfoDesk?.querySelector('.btn-rating-src'),
        deskHasSalesBtn: !!textInfoDesk?.querySelector('.btn-sales-src'),
        mobHasRating: !!textInfoMob?.querySelector('#cfg-show-rating-mob'),
        mobHasSales: !!textInfoMob?.querySelector('#cfg-show-sales-mob'),
        mobHasRatingBtn: !!textInfoMob?.querySelector('.btn-rating-src-mob'),
        mobHasSalesBtn: !!textInfoMob?.querySelector('.btn-sales-src-mob')
      };
    });

    assert('1.8 Desktop Tab Desain Kartu TIDAK ada kontrol Rating', !duplicateCheck.deskHasRating && !duplicateCheck.deskHasRatingBtn);
    assert('1.9 Desktop Tab Desain Kartu TIDAK ada kontrol Terjual', !duplicateCheck.deskHasSales && !duplicateCheck.deskHasSalesBtn);
    assert('1.10 Mobile Tab Desain Kartu TIDAK ada kontrol Rating', !duplicateCheck.mobHasRating && !duplicateCheck.mobHasRatingBtn);
    assert('1.11 Mobile Tab Desain Kartu TIDAK ada kontrol Terjual', !duplicateCheck.mobHasSales && !duplicateCheck.mobHasSalesBtn);

    // =========================================================================
    // 2. PRODUK BARU: DEFAULT NULL (TANPA FALLBACK OTOMATIS DI PREVIEW)
    // =========================================================================
    console.log('\n--- 2. PRODUK BARU: DEFAULT NULL & PREVIEW BERSIH ---');

    // Pilih jenis produk physical dan Model A agar form Card 2 dan preview aktif
    await page.evaluate(() => {
      const prodType = document.querySelector('input[name="product_type_radio"][value="physical"]');
      if (prodType) {
        prodType.checked = true;
        prodType.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const newProdState = await page.evaluate(() => {
      const metrics = ProductForm.getPreviewMetricsConfig();
      const ratingAutoBtn = document.querySelector('.btn-rating-src[data-source="auto"]');
      const ratingManualBtn = document.querySelector('.btn-rating-src[data-source="manual"]');
      const salesAutoBtn = document.querySelector('.btn-sales-src[data-source="auto"]');
      const salesManualBtn = document.querySelector('.btn-sales-src[data-source="manual"]');
      const ratingManualContainer = document.getElementById('cfg-rating-manual-container');
      const salesManualContainer = document.getElementById('cfg-sales-manual-container');

      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const allPreviewText = cardPreview?.textContent || '';

      return {
        metrics,
        ratingAutoActive: ratingAutoBtn?.classList.contains('border-emerald-500'),
        ratingManualActive: ratingManualBtn?.classList.contains('border-emerald-500'),
        salesAutoActive: salesAutoBtn?.classList.contains('border-emerald-500'),
        salesManualActive: salesManualBtn?.classList.contains('border-emerald-500'),
        ratingManualHidden: ratingManualContainer?.classList.contains('hidden'),
        salesManualHidden: salesManualContainer?.classList.contains('hidden'),
        hasStarInPreview: !!cardPreview?.querySelector('.bi-star-fill'),
        hasTerjualInPreview: /terjual/i.test(allPreviewText)
      };
    });

    assert('2.1 Default metrics.rating.source bernilai null', newProdState.metrics?.rating?.source === null);
    assert('2.2 Default metrics.sales.source bernilai null', newProdState.metrics?.sales?.source === null);
    assert('2.3 Tombol Rating Otomatis TIDAK aktif secara default', !newProdState.ratingAutoActive);
    assert('2.4 Tombol Rating Manual TIDAK aktif secara default', !newProdState.ratingManualActive);
    assert('2.5 Tombol Terjual Otomatis TIDAK aktif secara default', !newProdState.salesAutoActive);
    assert('2.6 Tombol Terjual Manual TIDAK aktif secara default', !newProdState.salesManualActive);
    assert('2.7 Input manual Rating tersembunyi', newProdState.ratingManualHidden);
    assert('2.8 Input manual Terjual tersembunyi', newProdState.salesManualHidden);
    assert('2.9 Live preview TIDAK menampilkan rating bintang (tanpa fallback otomatis)', !newProdState.hasStarInPreview);
    assert('2.10 Live preview TIDAK menampilkan teks Terjual (tanpa fallback otomatis)', !newProdState.hasTerjualInPreview);

    // =========================================================================
    // 3. PILIHAN SUMBER OTOMATIS
    // =========================================================================
    console.log('\n--- 3. PILIHAN SUMBER DATA OTOMATIS ---');

    // Klik Otomatis pada Rating
    await page.evaluate(() => {
      document.querySelector('.btn-rating-src[data-source="auto"]').click();
    });
    await page.waitForTimeout(200);

    const ratingAutoResult = await page.evaluate(() => {
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const star = cardPreview?.querySelector('.bi-star-fill');
      const ratingAutoBtn = document.querySelector('.btn-rating-src[data-source="auto"]');
      const ratingManualBtn = document.querySelector('.btn-rating-src[data-source="manual"]');
      const desc = document.getElementById('cfg-rating-source-desc')?.textContent || '';
      return {
        autoActive: ratingAutoBtn?.classList.contains('border-emerald-500'),
        manualActive: ratingManualBtn?.classList.contains('border-emerald-500'),
        hasStar: !!star,
        ratingText: star?.parentElement?.textContent?.trim() || '',
        descCorrect: desc.includes('otomatis')
      };
    });

    assert('3.1 Tombol Rating Otomatis aktif setelah diklik', ratingAutoResult.autoActive);
    assert('3.2 Tombol Rating Manual tetap tidak aktif', !ratingAutoResult.manualActive);
    assert('3.3 Pratinjau kartu menampilkan rating toko aktual (5.0)', ratingAutoResult.hasStar && ratingAutoResult.ratingText.includes('5.0'));
    assert('3.4 Keterangan Rating Otomatis terupdate', ratingAutoResult.descCorrect);

    // Klik Otomatis pada Terjual
    await page.evaluate(() => {
      document.querySelector('.btn-sales-src[data-source="auto"]').click();
    });
    await page.waitForTimeout(200);

    const salesAutoResult = await page.evaluate(() => {
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const allText = cardPreview?.textContent || '';
      const salesAutoBtn = document.querySelector('.btn-sales-src[data-source="auto"]');
      const desc = document.getElementById('cfg-sales-source-desc')?.textContent || '';
      return {
        autoActive: salesAutoBtn?.classList.contains('border-emerald-500'),
        hasTerjual: /terjual/i.test(allText),
        descCorrect: desc.includes('otomatis')
      };
    });

    assert('3.5 Tombol Terjual Otomatis aktif setelah diklik', salesAutoResult.autoActive);
    assert('3.6 Pratinjau kartu menampilkan teks Terjual', salesAutoResult.hasTerjual);
    assert('3.7 Keterangan Terjual Otomatis terupdate', salesAutoResult.descCorrect);

    // =========================================================================
    // 4. PILIHAN SUMBER MANUAL & VALIDASI INPUT
    // =========================================================================
    console.log('\n--- 4. PILIHAN SUMBER MANUAL & INPUT REALTIME ---');

    // Klik Manual pada Rating
    await page.evaluate(() => {
      document.querySelector('.btn-rating-src[data-source="manual"]').click();
    });
    await page.waitForTimeout(200);

    const ratingManualInit = await page.evaluate(() => {
      const ratingManualBtn = document.querySelector('.btn-rating-src[data-source="manual"]');
      const ratingAutoBtn = document.querySelector('.btn-rating-src[data-source="auto"]');
      const container = document.getElementById('cfg-rating-manual-container');
      const hint = document.getElementById('cfg-rating-manual-hint');
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      return {
        manualActive: ratingManualBtn?.classList.contains('border-emerald-500'),
        autoActive: ratingAutoBtn?.classList.contains('border-emerald-500'),
        containerVisible: !container?.classList.contains('hidden'),
        hintVisible: !hint?.classList.contains('hidden'),
        hasStarInPreview: !!cardPreview?.querySelector('.bi-star-fill')
      };
    });

    assert('4.1 Tombol Rating Manual aktif', ratingManualInit.manualActive);
    assert('4.2 Tombol Rating Otomatis nonaktif', !ratingManualInit.autoActive);
    assert('4.3 Input Rating Manual ditampilkan', ratingManualInit.containerVisible);
    assert('4.4 Hint input Rating ditampilkan saat nilai kosong', ratingManualInit.hintVisible);
    assert('4.5 Pratinjau TIDAK menampilkan rating saat nilai manual kosong', !ratingManualInit.hasStarInPreview);

    // Masukkan nilai 4.8 pada Rating Manual
    await page.evaluate(() => {
      const inp = document.getElementById('cfg-rating-manual-val');
      if (inp) {
        inp.value = '4.8';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const ratingValResult = await page.evaluate(() => {
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const star = cardPreview?.querySelector('.bi-star-fill');
      const hint = document.getElementById('cfg-rating-manual-hint');
      return {
        ratingText: star?.parentElement?.textContent?.trim() || '',
        hintHidden: hint?.classList.contains('hidden')
      };
    });

    assert('4.6 Pratinjau menampilkan rating manual 4.8', ratingValResult.ratingText.includes('4.8'));
    assert('4.7 Hint input Rating tersembunyi setelah diisi valid', ratingValResult.hintHidden);

    // Klik Manual pada Terjual
    await page.evaluate(() => {
      document.querySelector('.btn-sales-src[data-source="manual"]').click();
    });
    await page.waitForTimeout(200);

    // Masukkan nilai 250 pada Terjual Manual
    await page.evaluate(() => {
      const inp = document.getElementById('cfg-sales-manual-val');
      if (inp) {
        inp.value = '250';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const salesValResult = await page.evaluate(() => {
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const allText = cardPreview?.textContent || '';
      const hint = document.getElementById('cfg-sales-manual-hint');
      return {
        hasTerjual250: allText.includes('250'),
        hintHidden: hint?.classList.contains('hidden')
      };
    });

    assert('4.8 Pratinjau menampilkan Terjual 250', salesValResult.hasTerjual250);
    assert('4.9 Hint input Terjual tersembunyi setelah diisi valid', salesValResult.hintHidden);

    // =========================================================================
    // 5. INDEPENDENSI SUMBER DATA
    // =========================================================================
    console.log('\n--- 5. INDEPENDENSI SUMBER DATA ---');

    // Ubah Rating kembali ke Otomatis sementara Terjual tetap Manual 250
    await page.evaluate(() => {
      document.querySelector('.btn-rating-src[data-source="auto"]').click();
    });
    await page.waitForTimeout(200);

    const mixedResult = await page.evaluate(() => {
      const metrics = ProductForm.getPreviewMetricsConfig();
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const star = cardPreview?.querySelector('.bi-star-fill');
      const allText = cardPreview?.textContent || '';
      return {
        ratingSrc: metrics?.rating?.source,
        salesSrc: metrics?.sales?.source,
        hasStar: !!star,
        hasTerjual: allText.includes('250')
      };
    });

    assert('5.1 Rating Otomatis & Terjual Manual dapat aktif bersamaan secara independen', mixedResult.ratingSrc === 'auto' && mixedResult.salesSrc === 'manual');
    assert('5.2 Preview menampilkan rating otomatis sekaligus terjual manual 250', mixedResult.hasStar && mixedResult.hasTerjual);

    // =========================================================================
    // 6. TOGGLE ON/OFF TAMPILKAN/SEMBUNYIKAN
    // =========================================================================
    console.log('\n--- 6. TOGGLE ON/OFF TAMPIL/SEMBUNYI ---');

    // Toggle Rating OFF
    await page.evaluate(() => {
      const chk = document.getElementById('cfg-show-rating');
      if (chk) {
        chk.checked = false;
        chk.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const ratingOffResult = await page.evaluate(() => {
      const panel = document.getElementById('cfg-rating-source-panel');
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      return {
        panelHidden: panel?.classList.contains('hidden'),
        hasStarInPreview: !!cardPreview?.querySelector('.bi-star-fill')
      };
    });

    assert('6.1 Toggle Rating OFF menyembunyikan subpanel sumber rating', ratingOffResult.panelHidden);
    assert('6.2 Toggle Rating OFF menghilangkan rating dari pratinjau kartu', !ratingOffResult.hasStarInPreview);

    // Toggle Rating ON kembali
    await page.evaluate(() => {
      const chk = document.getElementById('cfg-show-rating');
      if (chk) {
        chk.checked = true;
        chk.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const ratingOnAgain = await page.evaluate(() => {
      const panel = document.getElementById('cfg-rating-source-panel');
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      return {
        panelVisible: !panel?.classList.contains('hidden'),
        hasStarInPreview: !!cardPreview?.querySelector('.bi-star-fill')
      };
    });

    assert('6.3 Toggle Rating ON mengembalikan subpanel sumber rating', ratingOnAgain.panelVisible);
    assert('6.4 Toggle Rating ON menampilkan kembali rating di pratinjau kartu', ratingOnAgain.hasStarInPreview);

    // =========================================================================
    // 7. MODEL B (KARTU MINIMALIS) MUTUAL EXCLUSIVITY
    // =========================================================================
    console.log('\n--- 7. MODEL B (KARTU MINIMALIS) MUTUAL EXCLUSIVITY ---');

    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const modelBNoticeResult = await page.evaluate(() => {
      const notice = document.getElementById('cfg-metric-model-b-notice');
      const ratingChk = document.getElementById('cfg-show-rating');
      const salesChk = document.getElementById('cfg-show-sales');
      return {
        noticeVisible: !notice?.classList.contains('hidden'),
        ratingChecked: !!ratingChk?.checked,
        salesChecked: !!salesChk?.checked
      };
    });

    assert('7.1 Peringatan Model B (#cfg-metric-model-b-notice) tampil saat Model B aktif', modelBNoticeResult.noticeVisible);
    assert('7.2 Model B tidak membiarkan Rating & Terjual keduanya aktif bersamaan', !(modelBNoticeResult.ratingChecked && modelBNoticeResult.salesChecked));

    // Nyalakan Terjual saat Rating aktif pada Model B
    await page.evaluate(() => {
      const salesChk = document.getElementById('cfg-show-sales');
      if (salesChk) {
        salesChk.checked = true;
        salesChk.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const modelBMutualResult = await page.evaluate(() => {
      const ratingChk = document.getElementById('cfg-show-rating');
      const salesChk = document.getElementById('cfg-show-sales');
      return {
        ratingChecked: !!ratingChk?.checked,
        salesChecked: !!salesChk?.checked
      };
    });

    assert('7.3 Pada Model B, mengaktifkan Terjual otomatis menonaktifkan Rating', modelBMutualResult.salesChecked && !modelBMutualResult.ratingChecked);

    // =========================================================================
    // 8. PERLINDUNGAN PRODUK LAMA (OLD PRODUCT DATA PROTECTION)
    // =========================================================================
    console.log('\n--- 8. PERLINDUNGAN DATA PRODUK LAMA ---');

    // 8a. Simulasikan edit produk lama dengan source 'auto'
    await page.evaluate(() => {
      const mockProdAuto = {
        id: 'prod-mock-auto',
        name: 'Produk Uji Lama Auto',
        product_type: 'physical',
        card_variant: 'A',
        price: 50000,
        rating_avg: 4.9,
        sales_count: 120,
        admin_card_preview_metrics: {
          rating: { source: 'auto', manual_value: null },
          sales: { source: 'auto', manual_value: null }
        }
      };
      ProductForm.loadProductForEdit(mockProdAuto);
    });
    await page.waitForTimeout(300);

    const oldProdAutoResult = await page.evaluate(() => {
      const ratingAutoBtn = document.querySelector('.btn-rating-src[data-source="auto"]');
      const salesAutoBtn = document.querySelector('.btn-sales-src[data-source="auto"]');
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const star = cardPreview?.querySelector('.bi-star-fill');
      const allText = cardPreview?.textContent || '';
      return {
        ratingAutoActive: ratingAutoBtn?.classList.contains('border-emerald-500'),
        salesAutoActive: salesAutoBtn?.classList.contains('border-emerald-500'),
        ratingText: star?.parentElement?.textContent?.trim() || '',
        hasTerjual: /terjual/i.test(allText)
      };
    });

    assert('8.1 Produk lama dengan sumber "auto" mempertahankan pilihan Otomatis', oldProdAutoResult.ratingAutoActive && oldProdAutoResult.salesAutoActive);
    assert('8.2 Produk lama dengan sumber "auto" merender data di pratinjau kartu', oldProdAutoResult.ratingText.includes('4.9') && oldProdAutoResult.hasTerjual);

    // 8b. Simulasikan edit produk lama dengan source 'manual'
    await page.evaluate(() => {
      const mockProdManual = {
        id: 'prod-mock-manual',
        name: 'Produk Uji Lama Manual',
        product_type: 'physical',
        card_variant: 'A',
        price: 75000,
        admin_card_preview_metrics: {
          rating: { source: 'manual', manual_value: 4.7 },
          sales: { source: 'manual', manual_value: 999 }
        }
      };
      ProductForm.loadProductForEdit(mockProdManual);
    });
    await page.waitForTimeout(300);

    const oldProdManualResult = await page.evaluate(() => {
      const ratingManualBtn = document.querySelector('.btn-rating-src[data-source="manual"]');
      const salesManualBtn = document.querySelector('.btn-sales-src[data-source="manual"]');
      const ratingVal = document.getElementById('cfg-rating-manual-val')?.value;
      const salesVal = document.getElementById('cfg-sales-manual-val')?.value;
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const star = cardPreview?.querySelector('.bi-star-fill');
      const allText = cardPreview?.textContent || '';
      return {
        ratingManualActive: ratingManualBtn?.classList.contains('border-emerald-500'),
        salesManualActive: salesManualBtn?.classList.contains('border-emerald-500'),
        ratingVal,
        salesVal,
        ratingText: star?.parentElement?.textContent?.trim() || '',
        has999: allText.includes('999')
      };
    });

    assert('8.3 Produk lama dengan sumber "manual" mempertahankan pilihan Manual', oldProdManualResult.ratingManualActive && oldProdManualResult.salesManualActive);
    assert('8.4 Nilai manual tersimpan dipertahankan pada input (4.7 & 999)', oldProdManualResult.ratingVal == '4.7' && oldProdManualResult.salesVal == '999');
    assert('8.5 Pratinjau kartu merender nilai manual produk lama (4.7 & 999)', oldProdManualResult.ratingText.includes('4.7') && oldProdManualResult.has999);

    // 8c. Simulasikan edit produk lama TANPA konfigurasi metrik eksplisit (legacy)
    await page.evaluate(() => {
      const mockProdLegacy = {
        id: 'prod-mock-legacy',
        name: 'Produk Uji Lama Legacy',
        product_type: 'physical',
        card_variant: 'A',
        price: 30000
        // admin_card_preview_metrics is undefined
      };
      ProductForm.loadProductForEdit(mockProdLegacy);
    });
    await page.waitForTimeout(300);

    const oldProdLegacyResult = await page.evaluate(() => {
      const metrics = ProductForm.getPreviewMetricsConfig();
      const cardPreview = document.getElementById('card-live-preview-box') || document.getElementById('product-card-preview-container');
      const allText = cardPreview?.textContent || '';
      return {
        ratingSrc: metrics?.rating?.source,
        salesSrc: metrics?.sales?.source,
        hasStar: !!cardPreview?.querySelector('.bi-star-fill'),
        hasTerjual: /terjual/i.test(allText)
      };
    });

    assert('8.6 Produk legacy tanpa metrik eksplisit mendapatkan source null (tidak dipaksa auto)', oldProdLegacyResult.ratingSrc === null && oldProdLegacyResult.salesSrc === null);
    assert('8.7 Produk legacy tidak menampilkan fallback rating/terjual sebelum ditentukan', !oldProdLegacyResult.hasStar && !oldProdLegacyResult.hasTerjual);

    // =========================================================================
    // 9. RESPONSIVE CHECK: MOBILE VIEWPORT (375x812)
    // =========================================================================
    console.log('\n--- 9. VERIFIKASI TAMPILAN RESPONSIVE (MOBILE) ---');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);

    const mobileCheck = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      const ratingSec = document.getElementById('section-step1-card-rating');
      const salesSec = document.getElementById('section-step1-card-sales');
      return {
        card2Visible: !!card2 && !card2.classList.contains('hidden'),
        ratingVisible: !!ratingSec && !ratingSec.classList.contains('hidden'),
        salesVisible: !!salesSec && !salesSec.classList.contains('hidden')
      };
    });

    assert('9.1 Card 2 responsif terlihat pada viewport mobile 375x812', mobileCheck.card2Visible);
    assert('9.2 Kontrol Rating responsif terlihat pada viewport mobile', mobileCheck.ratingVisible);
    assert('9.3 Kontrol Terjual responsif terlihat pada viewport mobile', mobileCheck.salesVisible);

  } catch (err) {
    console.error('Fatal test error:', err);
    errors.push('Fatal test error: ' + err.message);
    failCount++;
  } finally {
    await browser.close();
  }

  console.log('\n==================================================');
  console.log(`TOTAL PASS: ${passCount}`);
  console.log(`TOTAL FAIL: ${failCount}`);
  if (errors.length > 0) {
    console.log('\nFAILURES:');
    errors.forEach(e => console.log(' - ' + e));
  }
  console.log('==================================================');
  process.exit(failCount === 0 ? 0 : 1);
})();
