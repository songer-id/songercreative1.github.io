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
  console.log('=== TEST SUITE TASK 2.10C-6E-1: OTOMATISASI PREVIEW DUA FOOTER & STRUKTUR INPUT FOOTER ===\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

  try {
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') {
        pageErrors.push(msg.text());
      }
    });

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

    // Pilih Jenis Produk Fisik dan Model C (Kartu Detail)
    await page.evaluate(() => {
      const typeRad = document.querySelector('input[name="product_type_radio"][value="physical"]');
      if (typeRad) {
        typeRad.checked = true;
        typeRad.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(400);

    // =========================================================================
    // 1 & 2 & 3. PRODUK BARU: DUA FOOTER CONTOH PADA PREVIEW & INPUT TETAP KOSONG
    // =========================================================================
    console.log('--- 1, 2, 3. PRODUK BARU: DUA FOOTER CONTOH PADA PREVIEW & INPUT KOSONG ---');
    const previewData = await page.evaluate(() => {
      const previewCard = document.getElementById('card-live-preview-box');
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const f2Container = document.getElementById('container-card-footer-2');
      const addBtnWrapper = document.getElementById('wrapper-btn-add-card-footer-2');
      const addBtn = document.getElementById('btn-add-card-footer-2');
      const state = typeof ProductForm !== 'undefined' ? ProductForm.getPrimaryState() : {};

      return {
        cardText: previewCard ? previewCard.innerText : '',
        f1Val: f1Inp ? f1Inp.value : null,
        f2Val: f2Inp ? f2Inp.value : null,
        f1Placeholder: f1Inp ? f1Inp.getAttribute('placeholder') : null,
        f2ContainerHidden: f2Container ? f2Container.classList.contains('hidden') : null,
        addBtnWrapperVisible: addBtnWrapper ? !addBtnWrapper.classList.contains('hidden') : null,
        addBtnDisabled: addBtn ? addBtn.disabled : null,
        stateF1: state.card_footer_text,
        stateF2: state.card_footer_2_text
      };
    });

    assert('1.1 Produk baru Model C menampilkan teks contoh Footer 1 pada preview ("Tersedia berbagai Variasi")',
      previewData.cardText.includes('Tersedia berbagai Variasi'),
      `cardText: ${previewData.cardText}`
    );
    assert('1.2 Produk baru Model C menampilkan teks contoh Footer 2 pada preview ("Pengiriman Cepat & Aman")',
      previewData.cardText.includes('Pengiriman Cepat & Aman'),
      `cardText: ${previewData.cardText}`
    );
    assert('2.1 Input Footer 1 tetap kosong (tidak terisi otomatis oleh teks contoh)',
      previewData.f1Val === '',
      `f1Val: "${previewData.f1Val}"`
    );
    assert('2.2 Input Footer 1 memiliki placeholder "Pilih/Input"',
      previewData.f1Placeholder === 'Pilih/Input',
      `placeholder: "${previewData.f1Placeholder}"`
    );
    assert('3.1 Input Footer 2 tetap kosong',
      previewData.f2Val === '',
      `f2Val: "${previewData.f2Val}"`
    );
    assert('3.2 Container Footer 2 belum aktif (tersembunyi)',
      previewData.f2ContainerHidden === true
    );
    assert('3.3 Tombol "+ Tambah Label Footer" ditampilkan',
      previewData.addBtnWrapperVisible === true
    );
    assert('3.4 Tombol "+ Tambah Label Footer" disabled saat Footer 1 belum valid/kosong',
      previewData.addBtnDisabled === true
    );

    // =========================================================================
    // 4 & 5. TEKS CONTOH TIDAK TERSIMPAN KE STATE & TIDAK MASUK DATABASE
    // =========================================================================
    console.log('\n--- 4 & 5. TEKS CONTOH TIDAK TERSIMPAN KE STATE ATAU DATABASE ---');
    assert('4.1 Teks contoh tidak tersimpan ke primaryState.card_footer_text',
      previewData.stateF1 === '' || previewData.stateF1 === undefined || previewData.stateF1 === null,
      `stateF1: ${previewData.stateF1}`
    );
    assert('4.2 Teks contoh tidak tersimpan ke primaryState.card_footer_2_text',
      previewData.stateF2 === '' || previewData.stateF2 === undefined || previewData.stateF2 === null,
      `stateF2: ${previewData.stateF2}`
    );

    // Simpan draf dan pastikan data produk tersimpan tidak memiliki teks contoh
    const draftSaveResult = await page.evaluate(() => {
      const nameInput = document.getElementById('input-prod-name');
      if (nameInput) {
        nameInput.value = 'Produk Uji Coba Footer Draf';
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const draftBtn = document.getElementById('btn-save-draft');
      if (draftBtn) draftBtn.click();

      const products = DB.getProducts();
      const savedProd = products.find(p => p.name === 'Produk Uji Coba Footer Draf');
      return {
        savedProdF1: savedProd ? savedProd.card_footer_text : null,
        savedProdF2: savedProd ? savedProd.card_footer_2_text : null
      };
    });

    assert('5.1 Teks contoh tidak ikut tersimpan ke database saat simpan draf (F1 kosong)',
      draftSaveResult.savedProdF1 === '' || draftSaveResult.savedProdF1 === undefined || draftSaveResult.savedProdF1 === null,
      `savedProdF1: "${draftSaveResult.savedProdF1}"`
    );
    assert('5.2 Teks contoh tidak ikut tersimpan ke database saat simpan draf (F2 kosong)',
      draftSaveResult.savedProdF2 === '' || draftSaveResult.savedProdF2 === undefined || draftSaveResult.savedProdF2 === null,
      `savedProdF2: "${draftSaveResult.savedProdF2}"`
    );

    // =========================================================================
    // 6. FOOTER 1 DIISI, PREVIEW BERUBAH SECARA REALTIME
    // =========================================================================
    console.log('\n--- 6. FOOTER 1 DIISI, PREVIEW BERUBAH SECARA REALTIME ---');
    await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      if (f1Inp) {
        f1Inp.value = 'Garansi Resmi 1 Tahun';
        f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const f1TypedData = await page.evaluate(() => {
      const previewCard = document.getElementById('card-live-preview-box');
      const addBtn = document.getElementById('btn-add-card-footer-2');
      return {
        cardText: previewCard ? previewCard.innerText : '',
        addBtnDisabled: addBtn ? addBtn.disabled : null
      };
    });

    assert('6.1 Footer 1 preview langsung menampilkan teks aktual yang diisi seller ("Garansi Resmi 1 Tahun")',
      f1TypedData.cardText.includes('Garansi Resmi 1 Tahun'),
      `cardText: ${f1TypedData.cardText}`
    );
    assert('6.2 Footer 2 preview tetap menampilkan teks contoh karena belum diisi ("Pengiriman Cepat & Aman")',
      f1TypedData.cardText.includes('Pengiriman Cepat & Aman'),
      `cardText: ${f1TypedData.cardText}`
    );
    assert('6.3 Tombol "+ Tambah Label Footer" sekarang aktif/enabled karena Footer 1 sudah valid',
      f1TypedData.addBtnDisabled === false
    );

    // =========================================================================
    // 7. FOOTER 2 DAPAT DIAKTIFKAN SETELAH FOOTER 1 VALID
    // =========================================================================
    console.log('\n--- 7 & 8. AKTIVASI FOOTER 2 & PREVIEW FOOTER 2 KOSONG ---');
    await page.evaluate(() => {
      const addBtn = document.getElementById('btn-add-card-footer-2');
      if (addBtn) addBtn.click();
    });
    await page.waitForTimeout(200);

    const f2ActivatedData = await page.evaluate(() => {
      const f2Container = document.getElementById('container-card-footer-2');
      const addBtnWrapper = document.getElementById('wrapper-btn-add-card-footer-2');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const previewCard = document.getElementById('card-live-preview-box');
      return {
        f2ContainerHidden: f2Container ? f2Container.classList.contains('hidden') : null,
        addBtnWrapperVisible: addBtnWrapper ? !addBtnWrapper.classList.contains('hidden') : null,
        f2Val: f2Inp ? f2Inp.value : null,
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('7.1 Footer 2 container ditampilkan setelah tombol Tambah diklik',
      f2ActivatedData.f2ContainerHidden === false
    );
    assert('7.2 Tombol "+ Tambah Label Footer" disembunyikan saat Footer 2 aktif',
      f2ActivatedData.addBtnWrapperVisible === false
    );
    assert('8.1 Footer 2 yang baru dibuka nilainya tetap kosong',
      f2ActivatedData.f2Val === ''
    );
    assert('8.2 Footer 2 kosong tetap menampilkan teks contoh pada preview ("Pengiriman Cepat & Aman")',
      f2ActivatedData.cardText.includes('Pengiriman Cepat & Aman')
    );

    // =========================================================================
    // 9. FOOTER 2 DIISI, PREVIEW BERUBAH SECARA REALTIME
    // =========================================================================
    console.log('\n--- 9. FOOTER 2 DIISI, PREVIEW BERUBAH SECARA REALTIME ---');
    await page.evaluate(() => {
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      if (f2Inp) {
        f2Inp.value = 'Gratis Ongkir Se-Indonesia';
        f2Inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const f2TypedData = await page.evaluate(() => {
      const previewCard = document.getElementById('card-live-preview-box');
      return {
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('9.1 Preview menampilkan kedua teks aktual secara realtime (F1: "Garansi Resmi 1 Tahun")',
      f2TypedData.cardText.includes('Garansi Resmi 1 Tahun')
    );
    assert('9.2 Preview menampilkan kedua teks aktual secara realtime (F2: "Gratis Ongkir Se-Indonesia")',
      f2TypedData.cardText.includes('Gratis Ongkir Se-Indonesia')
    );

    // =========================================================================
    // 10 & 11. FOOTER 1 DIHAPUS KETIKA FOOTER 2 TERISI: OTOMATIS PEMINDAHAN FOOTER
    // =========================================================================
    console.log('\n--- 10 & 11. OTOMATISASI PEMINDAHAN FOOTER (F2 -> F1) SAAT F1 DIHAPUS ---');
    // Atur warna latar & teks kustom dan ikon pada Footer 2
    await page.evaluate(() => {
      const bgF2 = document.getElementById('cfg-footer-2-bg-color-side');
      const textF2 = document.getElementById('cfg-footer-2-text-color-side');
      if (bgF2) {
        bgF2.value = '#9333ea';
        bgF2.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (textF2) {
        textF2.value = '#fef08a';
        textF2.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const state = ProductForm.getPrimaryState();
      state.footer_2_badge_icon = 'truck';
    });
    await page.waitForTimeout(200);

    // Sekarang hapus teks Footer 1
    await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      if (f1Inp) {
        f1Inp.value = '';
        f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const shiftedData = await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const f2Container = document.getElementById('container-card-footer-2');
      const addBtnWrapper = document.getElementById('wrapper-btn-add-card-footer-2');
      const previewCard = document.getElementById('card-live-preview-box');
      const bgF1 = document.getElementById('cfg-footer-bg-color-side');
      const textF1 = document.getElementById('cfg-footer-text-color-side');
      const state = ProductForm.getPrimaryState();

      return {
        f1Val: f1Inp ? f1Inp.value : null,
        f2Val: f2Inp ? f2Inp.value : null,
        f2ContainerHidden: f2Container ? f2Container.classList.contains('hidden') : null,
        addBtnWrapperVisible: addBtnWrapper ? !addBtnWrapper.classList.contains('hidden') : null,
        stateF1: state.card_footer_text,
        stateF2: state.card_footer_2_text,
        stateIconF1: state.footer_badge_icon,
        stateIconF2: state.footer_2_badge_icon,
        bgF1Val: bgF1 ? bgF1.value : null,
        textF1Val: textF1 ? textF1.value : null,
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('10.1 Teks Footer 2 otomatis berpindah menjadi teks Footer 1 ("Gratis Ongkir Se-Indonesia")',
      shiftedData.f1Val === 'Gratis Ongkir Se-Indonesia' && shiftedData.stateF1 === 'Gratis Ongkir Se-Indonesia',
      `f1Val: "${shiftedData.f1Val}", stateF1: "${shiftedData.stateF1}"`
    );
    assert('10.2 Ikon Footer 2 otomatis berpindah menjadi ikon Footer 1 ("truck")',
      shiftedData.stateIconF1 === 'truck',
      `stateIconF1: "${shiftedData.stateIconF1}"`
    );
    assert('10.3 Warna latar Footer 2 berpindah menjadi warna latar Footer 1 (#9333ea)',
      shiftedData.bgF1Val === '#9333ea',
      `bgF1Val: "${shiftedData.bgF1Val}"`
    );
    assert('10.4 Warna teks Footer 2 berpindah menjadi warna teks Footer 1 (#fef08a)',
      shiftedData.textF1Val === '#fef08a',
      `textF1Val: "${shiftedData.textF1Val}"`
    );
    assert('11.1 Footer 2 kembali kosong setelah seluruh konfigurasinya dipindahkan ke Footer 1',
      shiftedData.f2Val === '' && shiftedData.stateF2 === '',
      `f2Val: "${shiftedData.f2Val}", stateF2: "${shiftedData.stateF2}"`
    );
    assert('11.2 Container Footer 2 otomatis kembali nonaktif/tersembunyi setelah pemindahan',
      shiftedData.f2ContainerHidden === true
    );
    assert('11.3 Tombol "+ Tambah Label Footer" kembali ditampilkan',
      shiftedData.addBtnWrapperVisible === true
    );
    assert('11.4 Live preview Footer 1 menampilkan teks yang dipindahkan dan Footer 2 menampilkan contoh',
      shiftedData.cardText.includes('Gratis Ongkir Se-Indonesia') && shiftedData.cardText.includes('Pengiriman Cepat & Aman'),
      `cardText: ${shiftedData.cardText}`
    );

    // =========================================================================
    // 12. FOOTER 1 DAN FOOTER 2 SAMA-SAMA KOSONG: KEMBALI NONAKTIF
    // =========================================================================
    console.log('\n--- 12. FOOTER 1 & 2 KOSONG: FOOTER 2 KEMBALI TIDAK AKTIF ---');
    await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      if (f1Inp) {
        f1Inp.value = '';
        f1Inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const bothEmptyData = await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const f2Container = document.getElementById('container-card-footer-2');
      const addBtnWrapper = document.getElementById('wrapper-btn-add-card-footer-2');
      const addBtn = document.getElementById('btn-add-card-footer-2');
      const previewCard = document.getElementById('card-live-preview-box');

      return {
        f1Val: f1Inp ? f1Inp.value : null,
        f2Val: f2Inp ? f2Inp.value : null,
        f2ContainerHidden: f2Container ? f2Container.classList.contains('hidden') : null,
        addBtnWrapperVisible: addBtnWrapper ? !addBtnWrapper.classList.contains('hidden') : null,
        addBtnDisabled: addBtn ? addBtn.disabled : null,
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('12.1 Footer 1 kosong tetap kosong',
      bothEmptyData.f1Val === ''
    );
    assert('12.2 Footer 2 tetap tidak aktif (container hidden)',
      bothEmptyData.f2ContainerHidden === true
    );
    assert('12.3 Tombol "+ Tambah Label Footer" ditampilkan',
      bothEmptyData.addBtnWrapperVisible === true
    );
    assert('12.4 Tombol "+ Tambah Label Footer" disabled saat Footer 1 kosong',
      bothEmptyData.addBtnDisabled === true,
      `addBtnDisabled: ${bothEmptyData.addBtnDisabled}`
    );
    assert('12.5 Live preview kembali menampilkan kedua contoh lengkap ("Tersedia berbagai Variasi" & "Pengiriman Cepat & Aman")',
      bothEmptyData.cardText.includes('Tersedia berbagai Variasi') && bothEmptyData.cardText.includes('Pengiriman Cepat & Aman'),
      `cardText: ${bothEmptyData.cardText}`
    );

    // =========================================================================
    // 13. DATA PRODUK LAMA TETAP TERBACA
    // =========================================================================
    console.log('\n--- 13. PERLINDUNGAN DATA PRODUK LAMA (EDIT MODE) ---');
    await page.evaluate(() => {
      const legacyProdC = {
        id: 'legacy-prod-99',
        name: 'Produk Detail Legacy',
        price: 75000,
        stock: 10,
        is_active: true,
        product_type: 'physical',
        card_variant: 'C',
        card_footer_text: 'Footer Lama Strip 1',
        footer_badge_icon: 'truck',
        footer_bg_color: '#059669',
        footer_text_color: '#ffffff',
        card_footer_2_text: 'Footer Lama Strip 2',
        footer_2_badge_icon: 'shield-check',
        footer_2_bg_color: '#2563eb',
        footer_2_text_color: '#ffffff',
        custom_labels: ['Garansi']
      };
      ProductForm.loadProductForEdit(legacyProdC);
    });
    await page.waitForTimeout(500);

    const legacyData = await page.evaluate(() => {
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const f2Container = document.getElementById('container-card-footer-2');
      const addBtnWrapper = document.getElementById('wrapper-btn-add-card-footer-2');
      const previewCard = document.getElementById('card-live-preview-box');

      return {
        f1Val: f1Inp ? f1Inp.value : null,
        f2Val: f2Inp ? f2Inp.value : null,
        f2ContainerHidden: f2Container ? f2Container.classList.contains('hidden') : null,
        addBtnWrapperVisible: addBtnWrapper ? !addBtnWrapper.classList.contains('hidden') : null,
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('13.1 Edit Produk Lama: Input Footer 1 membaca teks tersimpan ("Footer Lama Strip 1")',
      legacyData.f1Val === 'Footer Lama Strip 1',
      `f1Val: "${legacyData.f1Val}"`
    );
    assert('13.2 Edit Produk Lama: Input Footer 2 membaca teks tersimpan ("Footer Lama Strip 2")',
      legacyData.f2Val === 'Footer Lama Strip 2',
      `f2Val: "${legacyData.f2Val}"`
    );
    assert('13.3 Edit Produk Lama: Container Footer 2 otomatis terbuka/aktif karena Footer 2 sudah ada',
      legacyData.f2ContainerHidden === false
    );
    assert('13.4 Edit Produk Lama: Tombol Tambah tersembunyi karena Footer 2 sudah aktif',
      legacyData.addBtnWrapperVisible === false
    );
    assert('13.5 Edit Produk Lama: Pratinjau live menampilkan kedua teks aktual produk lama',
      legacyData.cardText.includes('Footer Lama Strip 1') && legacyData.cardText.includes('Footer Lama Strip 2'),
      `cardText: ${legacyData.cardText}`
    );

    // =========================================================================
    // 14. ETALASE OFF/ON TIDAK MENGHILANGKAN KONFIGURASI
    // =========================================================================
    console.log('\n--- 14. ETALASE OFF/ON TIDAK MENGHILANGKAN KONFIGURASI ---');
    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle) {
        toggle.checked = false;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const etalaseOffData = await page.evaluate(() => {
      const notice = document.getElementById('card2-etalase-off-notice');
      const activeContent = document.getElementById('card2-active-content');
      const state = ProductForm.getPrimaryState();
      return {
        noticeVisible: notice ? !notice.classList.contains('hidden') : null,
        activeContentHidden: activeContent ? activeContent.classList.contains('hidden') : null,
        stateF1: state.card_footer_text,
        stateF2: state.card_footer_2_text
      };
    });

    assert('14.1 Etalase OFF: Keterangan "Hanya Tersedia jika Kartu Ditampilkan di Etalase Toko" tampil',
      etalaseOffData.noticeVisible === true
    );
    assert('14.2 Etalase OFF: Konten aktif Card 2 disembunyikan',
      etalaseOffData.activeContentHidden === true
    );
    assert('14.3 Etalase OFF: Konfigurasi Footer di primaryState tidak terhapus (F1 & F2 utuh)',
      etalaseOffData.stateF1 === 'Footer Lama Strip 1' && etalaseOffData.stateF2 === 'Footer Lama Strip 2'
    );

    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-is-active-form');
      if (toggle) {
        toggle.checked = true;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const etalaseOnData = await page.evaluate(() => {
      const notice = document.getElementById('card2-etalase-off-notice');
      const activeContent = document.getElementById('card2-active-content');
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');
      const previewCard = document.getElementById('card-live-preview-box');

      return {
        noticeHidden: notice ? notice.classList.contains('hidden') : null,
        activeContentVisible: activeContent ? !activeContent.classList.contains('hidden') : null,
        f1Val: f1Inp ? f1Inp.value : null,
        f2Val: f2Inp ? f2Inp.value : null,
        cardText: previewCard ? previewCard.innerText : ''
      };
    });

    assert('14.4 Etalase kembali ON: Notice Etalase OFF tersembunyi',
      etalaseOnData.noticeHidden === true
    );
    assert('14.5 Etalase kembali ON: Konten aktif Card 2 kembali ditampilkan',
      etalaseOnData.activeContentVisible === true
    );
    assert('14.6 Etalase kembali ON: Nilai Footer 1 dan Footer 2 tetap utuh pada input',
      etalaseOnData.f1Val === 'Footer Lama Strip 1' && etalaseOnData.f2Val === 'Footer Lama Strip 2'
    );
    assert('14.7 Etalase kembali ON: Preview kartu tetap merender teks aktual',
      etalaseOnData.cardText.includes('Footer Lama Strip 1') && etalaseOnData.cardText.includes('Footer Lama Strip 2')
    );

    // =========================================================================
    // 15. PREVIEW MOBILE DAN DESKTOP TETAP BENAR
    // =========================================================================
    console.log('\n--- 15. VERIFIKASI TAMPILAN RESPONSIVE (MOBILE & DESKTOP) ---');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);

    const mobileData = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      const f1Container = document.getElementById('container-card-footer-1');
      const f2Container = document.getElementById('container-card-footer-2');
      const f1Inp = document.getElementById('input-card-footer-text-side');
      const f2Inp = document.getElementById('input-card-footer-2-text-side');

      return {
        card2Visible: card2 ? !card2.classList.contains('hidden') : null,
        f1Visible: f1Container ? !f1Container.classList.contains('hidden') : null,
        f2Visible: f2Container ? !f2Container.classList.contains('hidden') : null,
        f1InpWidth: f1Inp ? f1Inp.getBoundingClientRect().width : 0,
        f2InpWidth: f2Inp ? f2Inp.getBoundingClientRect().width : 0,
        bodyScrollWidth: document.body.scrollWidth,
        windowWidth: window.innerWidth
      };
    });

    assert('15.1 Viewport Mobile 375x812: Card 2 terlihat tanpa overflow horizontal',
      mobileData.card2Visible === true && mobileData.bodyScrollWidth <= mobileData.windowWidth + 2,
      `scrollWidth: ${mobileData.bodyScrollWidth}, windowWidth: ${mobileData.windowWidth}`
    );
    assert('15.2 Viewport Mobile 375x812: Input Footer 1 & 2 memiliki ruang lebar yang cukup (> 200px)',
      mobileData.f1InpWidth > 200 && mobileData.f2InpWidth > 200,
      `f1Width: ${mobileData.f1InpWidth}, f2Width: ${mobileData.f2InpWidth}`
    );

    // Kembalikan ke Desktop
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);

    // =========================================================================
    // 16. TIDAK ADA ERROR JAVASCRIPT ATAU ID DUPLIKAT
    // =========================================================================
    console.log('\n--- 16. BEBAS ERROR JAVASCRIPT & ID DUPLIKAT ---');
    const duplicateIdCheck = await page.evaluate(() => {
      const ids = {};
      const duplicates = [];
      document.querySelectorAll('#card-step1-card-info [id]').forEach(el => {
        const id = el.id;
        if (!id) return;
        if (ids[id]) duplicates.push(id);
        else ids[id] = true;
      });
      return duplicates;
    });

    assert('16.1 Tidak ada error JavaScript pada console selama interaksi pengujian',
      pageErrors.length === 0,
      pageErrors.join('; ')
    );
    assert('16.2 Tidak ada ID duplikat pada Card 2 / Footer',
      duplicateIdCheck.length === 0,
      `Duplicate IDs: ${duplicateIdCheck.join(', ')}`
    );

    const accordionCheck = await page.evaluate(() => {
      return {
        hasAccordionGroup: Boolean(document.getElementById('accordion-group-footer')),
        hasAccordionBtn: Boolean(document.getElementById('btn-accordion-footer')),
        hasAccordionBody: Boolean(document.getElementById('accordion-body-footer'))
      };
    });

    assert('16.3 Elemen accordion lama (#accordion-group-footer) sudah tidak ada',
      accordionCheck.hasAccordionGroup === false
    );
    assert('16.4 Tombol accordion lama (#btn-accordion-footer) sudah tidak ada',
      accordionCheck.hasAccordionBtn === false
    );

  } catch (err) {
    console.error('Test Suite Error:', err);
    failCount++;
  } finally {
    await browser.close();
  }

  console.log('\n==================================================');
  console.log(`TOTAL PASS: ${passCount}`);
  console.log(`TOTAL FAIL: ${failCount}`);
  console.log('==================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
})();
