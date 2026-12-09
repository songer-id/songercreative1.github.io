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
  console.log('=== TEST SUITE TASK 2.10C-6D: OTOMATISASI KETERSEDIAAN CARD 2 ===\n');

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

    // Pilih Jenis Produk Fisik dan Model A terlebih dahulu agar Step 1 terbuka lengkap
    await page.evaluate(() => {
      const typeRad = document.querySelector('input[name="product_type_radio"][value="physical"]');
      if (typeRad) {
        typeRad.checked = true;
        typeRad.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // =========================================================================
    // 1. SKENARIO 1: ETALASE OFF MENAMPILKAN PESAN TERKUNCI PADA CARD 2
    // =========================================================================
    console.log('--- 1. SKENARIO ETALASE OFF ---');

    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle && toggle.checked) {
        toggle.checked = false;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s1Result = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      const offNotice = document.getElementById('card2-etalase-off-notice');
      const activeContent = document.getElementById('card2-active-content');
      return {
        card2Visible: card2 && !card2.classList.contains('hidden'),
        offNoticeVisible: offNotice && !offNotice.classList.contains('hidden'),
        offNoticeText: offNotice?.textContent?.trim() || '',
        activeContentHidden: activeContent && activeContent.classList.contains('hidden')
      };
    });

    assert('1.1 Card 2 tetap ditampilkan saat Etalase OFF', s1Result.card2Visible);
    assert('1.2 Pesan terkunci Etalase OFF ditampilkan', s1Result.offNoticeVisible);
    assert('1.3 Teks pesan terkunci sesuai aturan ("Hanya Tersedia jika Kartu Ditampilkan di Etalase Toko.")', s1Result.offNoticeText.includes('Hanya Tersedia jika Kartu Ditampilkan di Etalase Toko'));
    assert('1.4 Konten aktif & seluruh kontrol Card 2 disembunyikan saat Etalase OFF', s1Result.activeContentHidden);

    // =========================================================================
    // 2. SKENARIO 2: ETALASE KEMBALI ON, CARD 2 KEMBALI TERBUKA
    // =========================================================================
    console.log('\n--- 2. SKENARIO ETALASE ON ---');

    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle && !toggle.checked) {
        toggle.checked = true;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s2Result = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      const offNotice = document.getElementById('card2-etalase-off-notice');
      const activeContent = document.getElementById('card2-active-content');
      return {
        card2Visible: card2 && !card2.classList.contains('hidden'),
        offNoticeHidden: offNotice && offNotice.classList.contains('hidden'),
        activeContentVisible: activeContent && !activeContent.classList.contains('hidden')
      };
    });

    assert('2.1 Card 2 tetap terbuka saat Etalase ON', s2Result.card2Visible);
    assert('2.2 Pesan terkunci Etalase OFF disembunyikan', s2Result.offNoticeHidden);
    assert('2.3 Konten aktif Card 2 kembali ditampilkan', s2Result.activeContentVisible);

    // =========================================================================
    // 3. SKENARIO 3: MODEL A (KARTU KLASIK)
    // =========================================================================
    console.log('\n--- 3. SKENARIO MODEL A (KARTU KLASIK) ---');

    await page.evaluate(() => {
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s3Result = await page.evaluate(() => {
      const lblControls = document.getElementById('label-custom-controls');
      const lblNoticeB = document.getElementById('label-custom-model-b-notice');
      const footersSec = document.getElementById('section-step1-input7-footers');
      const ratingSec = document.getElementById('section-step1-card-rating');
      const salesSec = document.getElementById('section-step1-card-sales');
      return {
        labelsAvailable: lblControls && !lblControls.classList.contains('hidden'),
        noticeBHidden: lblNoticeB && lblNoticeB.classList.contains('hidden'),
        footerHidden: footersSec && footersSec.classList.contains('hidden'),
        ratingVisible: ratingSec && !ratingSec.classList.contains('hidden'),
        salesVisible: salesSec && !salesSec.classList.contains('hidden')
      };
    });

    assert('3.1 Model A: Kontrol Label Khusus tersedia', s3Result.labelsAvailable);
    assert('3.2 Model A: Pesan ketidaktersediaan Model B tersembunyi', s3Result.noticeBHidden);
    assert('3.3 Model A: Footer Kartu tidak tersedia (tersembunyi)', s3Result.footerHidden);
    assert('3.4 Model A: Rating tersedia', s3Result.ratingVisible);
    assert('3.5 Model A: Teks Terjual tersedia', s3Result.salesVisible);

    // =========================================================================
    // 4. SKENARIO 4: MODEL B (KARTU MINIMALIS)
    // =========================================================================
    console.log('\n--- 4. SKENARIO MODEL B (KARTU MINIMALIS) ---');

    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s4Result = await page.evaluate(() => {
      const lblControls = document.getElementById('label-custom-controls');
      const lblNoticeB = document.getElementById('label-custom-model-b-notice');
      const footersSec = document.getElementById('section-step1-input7-footers');
      const ratingSec = document.getElementById('section-step1-card-rating');
      const salesSec = document.getElementById('section-step1-card-sales');
      return {
        labelsControlsHidden: lblControls && lblControls.classList.contains('hidden'),
        noticeBVisible: lblNoticeB && !lblNoticeB.classList.contains('hidden'),
        noticeBText: lblNoticeB?.textContent?.trim() || '',
        footerHidden: footersSec && footersSec.classList.contains('hidden'),
        ratingVisible: ratingSec && !ratingSec.classList.contains('hidden'),
        salesVisible: salesSec && !salesSec.classList.contains('hidden')
      };
    });

    assert('4.1 Model B: Kontrol Label Khusus tidak dapat digunakan (tersembunyi)', s4Result.labelsControlsHidden);
    assert('4.2 Model B: Pesan ketidaktersediaan Label Khusus ditampilkan', s4Result.noticeBVisible);
    assert('4.3 Model B: Teks pesan sesuai ("Label Khusus Tidak Tersedia Untuk Kartu Produk Versi Kartu Minimalis.")', s4Result.noticeBText.includes('Label Khusus Tidak Tersedia Untuk Kartu Produk Versi Kartu Minimalis'));
    assert('4.4 Model B: Footer Kartu tidak tersedia (tersembunyi)', s4Result.footerHidden);
    assert('4.5 Model B: Rating tersedia', s4Result.ratingVisible);
    assert('4.6 Model B: Teks Terjual tersedia', s4Result.salesVisible);

    // =========================================================================
    // 5. SKENARIO 5: MUTUAL EXCLUSIVITY MODEL B
    // =========================================================================
    console.log('\n--- 5. SKENARIO MUTUAL EXCLUSIVITY MODEL B ---');

    const s5Result = await page.evaluate(() => {
      const noticeMutual = document.getElementById('cfg-metric-model-b-notice');
      const ratingToggle = document.getElementById('cfg-show-rating');
      const salesToggle = document.getElementById('cfg-show-sales');

      // Aktifkan keduanya untuk cek auto-turnoff
      if (ratingToggle) {
        ratingToggle.checked = true;
        ratingToggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (salesToggle) {
        salesToggle.checked = true;
        salesToggle.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const bothActive = ratingToggle?.checked && salesToggle?.checked;
      const salesTurnedOffRating = salesToggle?.checked && !ratingToggle?.checked;

      return {
        noticeVisible: noticeMutual && !noticeMutual.classList.contains('hidden'),
        bothActive: Boolean(bothActive),
        mutualExclusivityWorking: Boolean(salesTurnedOffRating)
      };
    });

    assert('5.1 Model B: Peringatan mutual exclusivity (#cfg-metric-model-b-notice) tampil', s5Result.noticeVisible);
    assert('5.2 Model B: Rating dan Terjual tidak dapat aktif bersamaan', !s5Result.bothActive);
    assert('5.3 Model B: Mengaktifkan Terjual otomatis mematikan Rating', s5Result.mutualExclusivityWorking);

    // =========================================================================
    // 6. SKENARIO 6: MODEL C (KARTU DETAIL)
    // =========================================================================
    console.log('\n--- 6. SKENARIO MODEL C (KARTU DETAIL) ---');

    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s6Result = await page.evaluate(() => {
      const lblControls = document.getElementById('label-custom-controls');
      const lblNoticeB = document.getElementById('label-custom-model-b-notice');
      const footersSec = document.getElementById('section-step1-input7-footers');
      const ratingSec = document.getElementById('section-step1-card-rating');
      const salesSec = document.getElementById('section-step1-card-sales');
      return {
        labelsAvailable: lblControls && !lblControls.classList.contains('hidden'),
        noticeBHidden: lblNoticeB && lblNoticeB.classList.contains('hidden'),
        footerAvailable: footersSec && !footersSec.classList.contains('hidden'),
        ratingVisible: ratingSec && !ratingSec.classList.contains('hidden'),
        salesVisible: salesSec && !salesSec.classList.contains('hidden')
      };
    });

    assert('6.1 Model C: Label Khusus tersedia', s6Result.labelsAvailable);
    assert('6.2 Model C: Pesan ketidaktersediaan Model B tersembunyi', s6Result.noticeBHidden);
    assert('6.3 Model C: Footer Kartu tersedia (tampil)', s6Result.footerAvailable);
    assert('6.4 Model C: Rating tersedia', s6Result.ratingVisible);
    assert('6.5 Model C: Teks Terjual tersedia', s6Result.salesVisible);

    // =========================================================================
    // 7 & 8. SKENARIO 7 & 8: MODEL C KE MODEL B KE MODEL C (PERLINDUNGAN DATA FOOTER & LABELS)
    // =========================================================================
    console.log('\n--- 7 & 8. PERLINDUNGAN DATA FOOTER & LABELS (C -> B -> C) ---');

    // Isi data Footer & Label pada Model C
    await page.evaluate(() => {
      const inpL1 = document.getElementById('input-custom-label-1');
      if (inpL1) {
        inpL1.value = 'Label C Khusus';
        inpL1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const inpF1 = document.getElementById('input-card-footer-text-side');
      if (inpF1) {
        inpF1.value = 'Garansi Kualitas C';
        inpF1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      if (inpF2) {
        inpF2.value = 'Kirim Cepat C';
        inpF2.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // Pindah ke Model B
    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s7Result = await page.evaluate(() => {
      const footersSec = document.getElementById('section-step1-input7-footers');
      const state = ProductForm.getPrimaryState();
      return {
        footerHiddenInB: footersSec && footersSec.classList.contains('hidden'),
        stateFooter1Preserved: state.card_footer_text === 'Garansi Kualitas C',
        stateFooter2Preserved: state.card_footer_2_text === 'Kirim Cepat C',
        stateLabelsPreserved: Array.isArray(state.custom_labels) && state.custom_labels.includes('Label C Khusus')
      };
    });

    assert('7.1 C ke B: Footer kartu tersembunyi di DOM', s7Result.footerHiddenInB);
    assert('7.2 C ke B: State Footer 1 tidak terhapus ("Garansi Kualitas C")', s7Result.stateFooter1Preserved);
    assert('7.3 C ke B: State Footer 2 tidak terhapus ("Kirim Cepat C")', s7Result.stateFooter2Preserved);
    assert('7.4 C ke B: State Label Khusus tidak terhapus ("Label C Khusus")', s7Result.stateLabelsPreserved);

    // Pindah kembali ke Model C
    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s8Result = await page.evaluate(() => {
      const footersSec = document.getElementById('section-step1-input7-footers');
      const inpL1 = document.getElementById('input-custom-label-1');
      const inpF1 = document.getElementById('input-card-footer-text-side');
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      const state = ProductForm.getPrimaryState();
      return {
        footerVisibleInC: footersSec && !footersSec.classList.contains('hidden'),
        inpL1Value: inpL1?.value,
        inpF1Value: inpF1?.value,
        inpF2Value: inpF2?.value,
        stateF1: state.card_footer_text,
        stateF2: state.card_footer_2_text
      };
    });

    assert('8.1 B ke C: Footer kembali tampil di DOM', s8Result.footerVisibleInC);
    assert('8.2 B ke C: Nilai Input Label 1 kembali muncul ("Label C Khusus")', s8Result.inpL1Value === 'Label C Khusus');
    assert('8.3 B ke C: Nilai Input Footer 1 kembali muncul ("Garansi Kualitas C")', s8Result.inpF1Value === 'Garansi Kualitas C');
    assert('8.4 B ke C: Nilai Input Footer 2 kembali muncul ("Kirim Cepat C")', s8Result.inpF2Value === 'Kirim Cepat C');

    // =========================================================================
    // 9. SKENARIO 9: ETALASE ON -> OFF -> ON (SELURUH KONFIGURASI TETAP UTUH)
    // =========================================================================
    console.log('\n--- 9. SINKRONISASI ETALASE ON -> OFF -> ON ---');

    // Set nilai manual rating & sales
    await page.evaluate(() => {
      const ratingManualBtn = document.querySelector('.btn-rating-src[data-source="manual"]');
      if (ratingManualBtn) ratingManualBtn.click();
      const ratingValInp = document.getElementById('cfg-rating-manual-val');
      if (ratingValInp) {
        ratingValInp.value = '4.8';
        ratingValInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const salesManualBtn = document.querySelector('.btn-sales-src[data-source="manual"]');
      if (salesManualBtn) salesManualBtn.click();
      const salesValInp = document.getElementById('cfg-sales-manual-val');
      if (salesValInp) {
        salesValInp.value = '555';
        salesValInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // Matikan Etalase (OFF)
    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle) {
        toggle.checked = false;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // Hidupkan kembali Etalase (ON)
    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle) {
        toggle.checked = true;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s9Result = await page.evaluate(() => {
      const inpL1 = document.getElementById('input-custom-label-1');
      const inpF1 = document.getElementById('input-card-footer-text-side');
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      const ratingVal = document.getElementById('cfg-rating-manual-val')?.value;
      const salesVal = document.getElementById('cfg-sales-manual-val')?.value;
      const metrics = ProductForm.getPreviewMetricsConfig();
      return {
        labelVal: inpL1?.value,
        footer1Val: inpF1?.value,
        footer2Val: inpF2?.value,
        ratingVal,
        salesVal,
        ratingSrc: metrics.rating.source,
        salesSrc: metrics.sales.source
      };
    });

    assert('9.1 ON->OFF->ON: Nilai Label 1 utuh ("Label C Khusus")', s9Result.labelVal === 'Label C Khusus');
    assert('9.2 ON->OFF->ON: Nilai Footer 1 utuh ("Garansi Kualitas C")', s9Result.footer1Val === 'Garansi Kualitas C');
    assert('9.3 ON->OFF->ON: Nilai Footer 2 utuh ("Kirim Cepat C")', s9Result.footer2Val === 'Kirim Cepat C');
    assert('9.4 ON->OFF->ON: Nilai Rating manual utuh (4.8)', s9Result.ratingVal === '4.8');
    assert('9.5 ON->OFF->ON: Nilai Sales manual utuh (555)', s9Result.salesVal === '555');
    assert('9.6 ON->OFF->ON: Sumber data Rating & Sales tetap manual', s9Result.ratingSrc === 'manual' && s9Result.salesSrc === 'manual');

    // =========================================================================
    // 10. SKENARIO 10: PERLINDUNGAN PRODUK LAMA (EDIT TANPA PERUBAHAN DATA)
    // =========================================================================
    console.log('\n--- 10. PERLINDUNGAN PRODUK LAMA ---');

    await page.evaluate(() => {
      const legacyProdB = {
        id: 'prod-legacy-b',
        name: 'Produk Legacy Minimalis',
        product_type: 'physical',
        card_variant: 'B',
        price: 90000,
        custom_labels: ['Label Legacy Tersimpan'],
        card_footer_text: 'Footer Tersimpan Legacy',
        admin_card_preview_metrics: {
          rating: { source: 'auto', manual_value: null },
          sales: { source: 'manual', manual_value: 777 }
        }
      };
      ProductForm.loadProductForEdit(legacyProdB);
    });
    await page.waitForTimeout(300);

    const s10Result = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const metrics = ProductForm.getPreviewMetricsConfig();
      const lblNoticeB = document.getElementById('label-custom-model-b-notice');
      const footersSec = document.getElementById('section-step1-input7-footers');
      return {
        variant: state.card_variant,
        customLabelsPreserved: Array.isArray(state.custom_labels) && state.custom_labels.includes('Label Legacy Tersimpan'),
        footerTextPreserved: state.card_footer_text === 'Footer Tersimpan Legacy',
        ratingSrc: metrics.rating.source,
        salesSrc: metrics.sales.source,
        salesVal: metrics.sales.manual_value,
        noticeBVisible: lblNoticeB && !lblNoticeB.classList.contains('hidden'),
        footerHidden: footersSec && footersSec.classList.contains('hidden')
      };
    });

    assert('10.1 Edit Produk Lama Model B: custom_labels tetap tersimpan', s10Result.customLabelsPreserved);
    assert('10.2 Edit Produk Lama Model B: card_footer_text tetap tersimpan', s10Result.footerTextPreserved);
    assert('10.3 Edit Produk Lama Model B: metrics rating (auto) & sales (manual: 777) utuh', s10Result.ratingSrc === 'auto' && s10Result.salesSrc === 'manual' && s10Result.salesVal === 777);
    assert('10.4 Edit Produk Lama Model B: Tampilan mengikuti aturan Model B (Label notice tampil, footer tersembunyi)', s10Result.noticeBVisible && s10Result.footerHidden);

    // =========================================================================
    // 11. SKENARIO 11: PREVIEW KARTU MENGIKUTI MODEL KARTU AKTIF
    // =========================================================================
    console.log('\n--- 11. PREVIEW KARTU MENGIKUTI MODEL AKTIF ---');

    // Cek preview saat Model B
    const s11PreviewB = await page.evaluate(() => {
      const preview = document.getElementById('card-live-preview-box');
      return {
        hasAspect34: !!preview?.querySelector('.aspect-\\[3\\/4\\]'),
        hasFooter1: !!preview?.textContent?.includes('Footer Tersimpan')
      };
    });
    assert('11.1 Model B Preview: Menampilkan foto rasio 3:4 (Potrait)', s11PreviewB.hasAspect34);
    assert('11.2 Model B Preview: Tidak menampilkan footer', !s11PreviewB.hasFooter1);

    // Ganti ke Model C
    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const s11PreviewC = await page.evaluate(() => {
      const preview = document.getElementById('card-live-preview-box');
      return {
        hasAspect43: !!preview?.querySelector('.aspect-\\[4\\/3\\]'),
        hasFooter1: !!preview?.textContent?.includes('Footer Tersimpan Legacy')
      };
    });
    assert('11.3 Model C Preview: Menampilkan foto rasio 4:3 (Lanskap)', s11PreviewC.hasAspect43);
    assert('11.4 Model C Preview: Menampilkan teks Footer dari data tersimpan', s11PreviewC.hasFooter1);

    // =========================================================================
    // 12. SKENARIO 12: VERIFIKASI VIEWPORT MOBILE (375x812)
    // =========================================================================
    console.log('\n--- 12. VERIFIKASI RESPONSIVITAS MOBILE ---');

    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);

    const s12Result = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      const offNotice = document.getElementById('card2-etalase-off-notice');
      const activeContent = document.getElementById('card2-active-content');
      const footersSec = document.getElementById('section-step1-input7-footers');
      const ratingSec = document.getElementById('section-step1-card-rating');
      const salesSec = document.getElementById('section-step1-card-sales');

      return {
        card2Visible: card2 && !card2.classList.contains('hidden'),
        activeContentVisible: activeContent && !activeContent.classList.contains('hidden'),
        footersVisible: footersSec && !footersSec.classList.contains('hidden'),
        ratingVisible: ratingSec && !ratingSec.classList.contains('hidden'),
        salesVisible: salesSec && !salesSec.classList.contains('hidden')
      };
    });

    assert('12.1 Mobile 375x812: Card 2 tampil dengan responsif', s12Result.card2Visible);
    assert('12.2 Mobile 375x812: Konten Card 2 aktif tampil dengan responsif', s12Result.activeContentVisible);
    assert('12.3 Mobile 375x812: Komponen Model C (Footers, Rating, Sales) terlihat', s12Result.footersVisible && s12Result.ratingVisible && s12Result.salesVisible);

    console.log('\n==================================================');
    console.log(`TOTAL PASS: ${passCount}`);
    console.log(`TOTAL FAIL: ${failCount}`);
    if (failCount > 0) {
      console.log('\nFAILURES:');
      errors.forEach(e => console.log(' - ' + e));
    }
    console.log('==================================================\n');

  } catch (err) {
    console.error('Fatal test error:', err);
    assert('Fatal error during test run', false, err.message);
  } finally {
    await browser.close();
  }
})();
