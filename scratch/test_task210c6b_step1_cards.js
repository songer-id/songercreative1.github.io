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
  console.log('=== TEST SUITE TASK 2.10C-6B: PEMISAHAN CARD STEP 1 ===\n');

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
    await page.waitForTimeout(300);

    console.log('--- 1. STRUKTUR DOM DUA CARD DI STEP 1 ---');

    // Cek Card 1 (#card-step1-product-info)
    const card1 = await page.$('#card-step1-product-info');
    assert('1.1 Card 1 (#card-step1-product-info) ditemukan di DOM', !!card1);

    const card1Parent = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      return c1 && c1.parentElement ? c1.parentElement.id : null;
    });
    assert('1.2 Card 1 langsung berada di bawah #step-pane-1', card1Parent === 'step-pane-1');

    const card1Title = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      const h2 = c1 ? c1.querySelector('h2') : null;
      return h2 ? h2.textContent.trim() : '';
    });
    assert('1.3 Judul Card 1 adalah "Informasi Produk"', card1Title === 'Informasi Produk');

    // Cek komponen Card 1 (Input 1 - 5)
    const card1Inputs = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      if (!c1) return null;
      return {
        sec1: !!c1.querySelector('#section-step1-input1-type'),
        sec2: !!c1.querySelector('#section-step1-input2-etalase'),
        sec3: !!c1.querySelector('#section-step1-input3-cardmodel'),
        sec4: !!c1.querySelector('#section-step1-input4-photo'),
        sec5: !!c1.querySelector('#section-step1-input5-name'),
        sec6: !!c1.querySelector('#section-step1-input6-labels'),
        sec7: !!c1.querySelector('#section-step1-input7-footers')
      };
    });
    assert('1.4 Card 1 memuat Input 1 (Jenis Produk)', card1Inputs.sec1);
    assert('1.5 Card 1 memuat Input 2 (Tampilkan di Etalase Toko)', card1Inputs.sec2);
    assert('1.6 Card 1 memuat Input 3 (Model Kartu Produk)', card1Inputs.sec3);
    assert('1.7 Card 1 memuat Input 4 (Foto Produk)', card1Inputs.sec4);
    assert('1.8 Card 1 memuat Input 5 (Nama Produk)', card1Inputs.sec5);
    assert('1.9 Card 1 TIDAK memuat Input 6 (Label Khusus)', !card1Inputs.sec6);
    assert('1.10 Card 1 TIDAK memuat Input 7 (Footer Kartu)', !card1Inputs.sec7);

    // Cek Card 2 (#card-step1-card-info)
    const card2 = await page.$('#card-step1-card-info');
    assert('1.11 Card 2 (#card-step1-card-info) ditemukan di DOM', !!card2);

    const card2Parent = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      return c2 && c2.parentElement ? c2.parentElement.id : null;
    });
    assert('1.12 Card 2 langsung berada di bawah #step-pane-1', card2Parent === 'step-pane-1');

    const areSiblings = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      const c2 = document.getElementById('card-step1-card-info');
      return c1 && c2 && c1.nextElementSibling === c2;
    });
    assert('1.13 Card 1 dan Card 2 adalah sibling berurutan di #step-pane-1', areSiblings);

    const card2Title = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      const h2 = c2 ? c2.querySelector('h2') : null;
      return h2 ? h2.textContent.trim() : '';
    });
    assert('1.14 Judul Card 2 adalah "Informasi Kartu Produk"', card2Title === 'Informasi Kartu Produk');

    // Cek komponen Card 2 (Input 6 & 7 + info text)
    const card2Inputs = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      if (!c2) return null;
      return {
        sec1: !!c2.querySelector('#section-step1-input1-type'),
        sec5: !!c2.querySelector('#section-step1-input5-name'),
        sec6: !!c2.querySelector('#section-step1-input6-labels'),
        sec7: !!c2.querySelector('#section-step1-input7-footers')
      };
    });
    assert('1.15 Card 2 TIDAK memuat Input 1', !card2Inputs.sec1);
    assert('1.16 Card 2 TIDAK memuat Input 5 (Nama Produk)', !card2Inputs.sec5);
    assert('1.17 Card 2 memuat Input 6 (Label Khusus)', card2Inputs.sec6);
    assert('1.18 Card 2 memuat Input 7 (Footer Kartu)', card2Inputs.sec7);

    // Cek Teks Informasi Kecil di Card 2
    const infoText = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      if (!c2) return '';
      const p = c2.querySelector('p.border-t');
      return p ? p.textContent.trim() : '';
    });
    const expectedInfoText = 'Buka Tab Desain Kartu pada Preview Kartu Produk, Untuk Mengubah Gaya/Desain Kartu Produk.';
    assert('1.19 Card 2 memuat teks informasi kecil yang sesuai spesifikasi', infoText === expectedInfoText, `Aktual: "${infoText}"`);

    // Styling Card 1 & Card 2
    const cardStyles = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      const c2 = document.getElementById('card-step1-card-info');
      return {
        c1Classes: c1 ? c1.className : '',
        c2Classes: c2 ? c2.className : ''
      };
    });
    assert('1.20 Card 1 memiliki class .step1-section-card bg-white rounded-lg', cardStyles.c1Classes.includes('step1-section-card') && cardStyles.c1Classes.includes('bg-white') && cardStyles.c1Classes.includes('rounded-lg'));
    assert('1.21 Card 2 memiliki class .step1-section-card bg-white rounded-lg', cardStyles.c2Classes.includes('step1-section-card') && cardStyles.c2Classes.includes('bg-white') && cardStyles.c2Classes.includes('rounded-lg'));

    console.log('\n--- 2. GATING & INTERAKSI DI STEP 1 ---');

    // 2.1 State awal: reset form baru -> Jenis Produk belum dipilih -> Card 2 harus hidden
    await page.evaluate(() => {
      ProductForm.initCreate();
    });
    await page.waitForTimeout(200);

    const c2HiddenInitial = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      return c2 ? c2.classList.contains('hidden') : false;
    });
    assert('2.1 Saat form baru dibuka (product_type belum dipilih), Card 2 tersembunyi (hidden)', c2HiddenInitial);

    // 2.2 Pilih Jenis Produk: Fisik
    await page.evaluate(() => {
      const r = document.querySelector('input[name="product_type_radio"][value="physical"]');
      if (r) {
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    // Pilih Model Kartu A
    await page.evaluate(() => {
      const r = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (r) {
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const c2VisibleModelA = await page.evaluate(() => {
      const c2 = document.getElementById('card-step1-card-info');
      return c2 ? !c2.classList.contains('hidden') : false;
    });
    assert('2.2 Saat Jenis Produk dan Model Kartu A dipilih, Card 2 muncul (tidak hidden)', c2VisibleModelA);

    // Pada Model A, Input 7 (Footer Kartu) harus tersembunyi
    const footerHiddenModelA = await page.evaluate(() => {
      const sec7 = document.getElementById('section-step1-input7-footers');
      return sec7 ? sec7.classList.contains('hidden') : false;
    });
    assert('2.3 Pada Model Kartu A, Footer Kartu tersembunyi', footerHiddenModelA);

    // 2.4 Klik Model Kartu C -> Footer Kartu harus muncul
    await page.evaluate(() => {
      const r = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (r) {
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(200);

    const footerVisibleModelC = await page.evaluate(() => {
      const sec7 = document.getElementById('section-step1-input7-footers');
      return sec7 ? !sec7.classList.contains('hidden') : false;
    });
    assert('2.4 Pada Model Kartu C, Footer Kartu muncul (tidak hidden)', footerVisibleModelC);

    // 2.5 Interaksi Label Khusus: toggle checkbox
    const labelToggleWorks = await page.evaluate(() => {
      const toggle = document.getElementById('toggle-enable-custom-labels');
      if (!toggle) return false;
      const initialChecked = toggle.checked;
      toggle.click();
      return toggle.checked !== initialChecked;
    });
    assert('2.5 Checkbox Toggle Label Khusus (#toggle-enable-custom-labels) dapat di-klik dan berfungsi', labelToggleWorks);

    // 2.6 Interaksi Footer Kartu: toggle accordion footer
    const footerAccordionWorks = await page.evaluate(() => {
      const btnAcc = document.getElementById('btn-accordion-footer');
      const body = document.getElementById('accordion-body-footer');
      if (!btnAcc || !body) return false;
      const initialOpen = !body.classList.contains('hidden');
      btnAcc.click();
      const afterClickOpen = !body.classList.contains('hidden');
      // Click again to restore
      btnAcc.click();
      return initialOpen !== afterClickOpen;
    });
    assert('2.6 Accordion Footer Kartu (#btn-accordion-footer) dapat di-toggle buka/tutup', footerAccordionWorks);

    const footerInputWorks = await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      if (!inp) return false;
      inp.value = 'Garansi Resmi';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      return inp.value === 'Garansi Resmi';
    });
    assert('2.7 Input Footer 1 (#input-card-footer-text-side) dapat menerima input', footerInputWorks);

    console.log('\n--- 3. MOBILE VIEWPORT CHECK (375x812) ---');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(200);

    const mobileLayout = await page.evaluate(() => {
      const c1 = document.getElementById('card-step1-product-info');
      const c2 = document.getElementById('card-step1-card-info');
      const actions = document.getElementById('step1-footer-actions');
      return {
        c1Visible: c1 && !c1.classList.contains('hidden') && c1.offsetWidth > 0,
        c2Visible: c2 && !c2.classList.contains('hidden') && c2.offsetWidth > 0,
        actionsVisible: actions && actions.offsetWidth > 0
      };
    });
    assert('3.1 Di mobile, Card 1 terlihat dengan lebar > 0', mobileLayout.c1Visible);
    assert('3.2 Di mobile, Card 2 terlihat dengan lebar > 0', mobileLayout.c2Visible);
    assert('3.3 Di mobile, Tombol Aksi Bawah terlihat dengan lebar > 0', mobileLayout.actionsVisible);

    await page.close();
  } catch (err) {
    console.error('Unhandled test exception:', err);
    failCount++;
  } finally {
    await browser.close();
  }

  console.log('\n=============================================================');
  console.log(`TOTAL PASS: ${passCount}`);
  console.log(`TOTAL FAIL: ${failCount}`);
  console.log('=============================================================');

  if (failCount > 0) {
    process.exit(1);
  }
})();
