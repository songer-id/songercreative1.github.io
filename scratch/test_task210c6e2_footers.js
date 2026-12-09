const { chromium } = require('playwright');
const path = require('path');

async function runTestSuite() {
  console.log('=== TEST SUITE TASK 2.10C-6E-2: SARAN TEKS, VALIDASI KARAKTER, & KATALOG IKON FOOTER ===\n');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const jsErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('favicon.ico') && !text.includes('net::ERR_CONNECTION_REFUSED')) {
        jsErrors.push(text);
      }
    }
  });
  page.on('pageerror', err => jsErrors.push(err.message));

  let passCount = 0;
  let failCount = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passCount++;
    } else {
      console.error(`  [FAIL] ${testName}`);
      failCount++;
    }
  }

  try {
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
    // SECTION A: VALIDASI TEKS, HINT INFORMASI, & REALTIME COUNTER
    // =========================================================================
    console.log('--- SECTION A: VALIDASI TEKS & REALTIME COUNTER ---');

    // A.1 Teks hint batas karakter
    const hintF1 = await page.evaluate(() => {
      const c1 = document.getElementById('container-card-footer-1');
      return c1 ? c1.innerText.includes('Minimal 1 – Maksimal 32 karakter') : false;
    });
    assert(hintF1, 'A.1.1 Informasi "Minimal 1 – Maksimal 32 karakter" tampil pada Footer 1');

    // A.2 Counter awal 0/32 untuk produk baru
    const countInitial = await page.evaluate(() => {
      const el = document.getElementById('footer-text-char-count-side');
      return el ? el.textContent.trim() : '';
    });
    assert(countInitial === '0/32', `A.1.2 Counter awal Footer 1 bernilai 0/32 (aktual: "${countInitial}")`);

    // A.3 Input spasi saja tidak valid
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = '    ';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(200);

    const spaceValidation = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const countEl = document.getElementById('footer-text-char-count-side');
      const btnIcon = document.getElementById('btn-footer-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-bg-hex-side');
      return {
        card_footer_text: state.card_footer_text,
        countText: countEl ? countEl.textContent.trim() : '',
        btnIconDisabled: btnIcon ? btnIcon.disabled : false,
        bgHexDisabled: bgHex ? bgHex.disabled : false
      };
    });
    assert(spaceValidation.card_footer_text === '', 'A.2.1 Input hanya spasi tidak disimpan sebagai nilai valid (primaryState kosong)');
    assert(spaceValidation.btnIconDisabled === true, 'A.2.2 Tombol Ikon tetap nonaktif/disabled saat input hanya spasi');
    assert(spaceValidation.bgHexDisabled === true, 'A.2.3 Input Warna tetap nonaktif/disabled saat input hanya spasi');

    // A.4 Satu karakter valid & counter realtime
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = 'X';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(200);

    const singleChar = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const countEl = document.getElementById('footer-text-char-count-side');
      const btnIcon = document.getElementById('btn-footer-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-bg-hex-side');
      return {
        card_footer_text: state.card_footer_text,
        countText: countEl ? countEl.textContent.trim() : '',
        btnIconDisabled: btnIcon ? btnIcon.disabled : false,
        bgHexDisabled: bgHex ? bgHex.disabled : false
      };
    });
    assert(singleChar.card_footer_text === 'X', 'A.3.1 Satu karakter valid disimpan ke primaryState');
    assert(singleChar.countText === '1/32', `A.3.2 Counter realtime bertambah menjadi 1/32 (aktual: "${singleChar.countText}")`);
    assert(singleChar.btnIconDisabled === false, 'A.3.3 Tombol Ikon aktif setelah 1 karakter valid');
    assert(singleChar.bgHexDisabled === false, 'A.3.4 Input Warna aktif setelah 1 karakter valid');

    // A.5 Karakter 32 grapheme valid
    const text32 = 'Garansi Resmi Presisi 100% Aman';
    await page.evaluate((t) => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = t;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }, text32);
    await page.waitForTimeout(200);

    const res32 = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const countEl = document.getElementById('footer-text-char-count-side');
      return {
        val: state.card_footer_text,
        countText: countEl ? countEl.textContent.trim() : ''
      };
    });
    assert(res32.val === text32, 'A.4.1 Teks 32 grapheme valid tersimpan utuh');
    assert(res32.countText === '31/32' || res32.countText === '32/32', `A.4.2 Counter menunjukkan panjang tepat (aktual: "${res32.countText}")`);

    // A.6 Teks lebih dari 32 grapheme otomatis dipotong maksimal 32
    const longText = 'Ini adalah teks yang sengaja dibuat sangat panjang sekali lebih dari tiga puluh dua karakter';
    await page.evaluate((t) => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = t;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }, longText);
    await page.waitForTimeout(200);

    const resLong = await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      const state = ProductForm.getPrimaryState();
      const countEl = document.getElementById('footer-text-char-count-side');
      return {
        inpVal: inp.value,
        stateVal: state.card_footer_text,
        countText: countEl ? countEl.textContent.trim() : ''
      };
    });
    assert(resLong.inpVal.length <= 32, `A.5.1 Input tidak boleh melebihi 32 karakter (panjang aktual: ${resLong.inpVal.length})`);
    assert(resLong.stateVal.length <= 32, `A.5.2 State tidak boleh melebihi 32 karakter (panjang aktual: ${resLong.stateVal.length})`);
    assert(resLong.countText === '32/32', `A.5.3 Counter menunjukkan 32/32 saat panjang mencapai batas (aktual: "${resLong.countText}")`);

    // A.7 Dukungan Emoji Unicode (Grapheme Clusters)
    const emojiStr = '⭐'.repeat(32);
    await page.evaluate((t) => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = t;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }, emojiStr);
    await page.waitForTimeout(200);

    const resEmoji = await page.evaluate(() => {
      const countEl = document.getElementById('footer-text-char-count-side');
      return countEl ? countEl.textContent.trim() : '';
    });
    assert(resEmoji === '32/32', `A.6.1 32 emoji terhitung presisi sebagai 32 grapheme ("${resEmoji}")`);

    // =========================================================================
    // SECTION B: MUTUAL EXCLUSION SARAN FOOTER 1 DAN FOOTER 2
    // =========================================================================
    console.log('\n--- SECTION B: MUTUAL EXCLUSION SARAN FOOTER 1 & FOOTER 2 ---');

    // Set Footer 1 dengan salah satu saran: "Proses Cepat & Garansi Presisi"
    const chosenF1 = 'Proses Cepat & Garansi Presisi';
    await page.evaluate((val) => {
      const inpF1 = document.getElementById('input-card-footer-text-side');
      inpF1.value = val;
      inpF1.dispatchEvent(new Event('input', { bubbles: true }));
    }, chosenF1);
    await page.waitForTimeout(300);

    // Aktifkan Footer 2
    await page.click('#btn-add-card-footer-2');
    await page.waitForTimeout(300);

    // B.1 Buka popover saran Footer 2 dan periksa bahwa chosenF1 TIDAK ada
    await page.click('#input-card-footer-2-text-side');
    await page.waitForTimeout(300);

    const f2Suggestions = await page.evaluate(() => {
      const pop = document.querySelector('.clean-datalist-popover:not(.hidden)');
      if (!pop) return [];
      return Array.from(pop.querySelectorAll('.clean-datalist-item')).map(el => (el.getAttribute('data-value') || el.innerText || '').trim());
    });
    assert(!f2Suggestions.includes(chosenF1), `B.1.1 Saran Footer 2 TIDAK menampilkan "${chosenF1}" yang sedang digunakan Footer 1`);
    assert(f2Suggestions.length > 0, `B.1.2 Saran Footer 2 tetap menampilkan opsi lainnya (total opsi: ${f2Suggestions.length})`);

    // B.2 Pilih saran untuk Footer 2: "Siap Kirim Seluruh Indonesia"
    const chosenF2 = 'Siap Kirim Seluruh Indonesia';
    await page.evaluate((val) => {
      const pop = document.querySelector('.clean-datalist-popover:not(.hidden)');
      if (pop) {
        const item = Array.from(pop.querySelectorAll('.clean-datalist-item')).find(it => (it.getAttribute('data-value') || '').trim() === val);
        if (item) item.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      }
    }, chosenF2);
    await page.waitForTimeout(300);

    const stateF2Text = await page.evaluate(() => ProductForm.getPrimaryState().card_footer_2_text);
    assert(stateF2Text === chosenF2, `B.2.1 Footer 2 terisi saran "${chosenF2}"`);

    // B.3 Buka popover saran Footer 1 dan periksa bahwa chosenF2 TIDAK ada
    await page.click('#input-card-footer-text-side');
    await page.waitForTimeout(300);

    const f1Suggestions = await page.evaluate(() => {
      const pop = document.querySelector('.clean-datalist-popover:not(.hidden)');
      if (!pop) return [];
      return Array.from(pop.querySelectorAll('.clean-datalist-item')).map(el => (el.getAttribute('data-value') || el.innerText || '').trim());
    });
    assert(!f1Suggestions.includes(chosenF2), `B.3.1 Saran Footer 1 TIDAK menampilkan "${chosenF2}" yang sedang digunakan Footer 2`);

    // B.4 Hapus Footer 2 -> Saran chosenF2 kembali tersedia pada Footer 1
    await page.click('#btn-remove-card-footer-2');
    await page.waitForTimeout(300);

    await page.click('#input-card-footer-text-side');
    await page.waitForTimeout(300);

    const f1SuggestionsAfterF2Cleared = await page.evaluate(() => {
      const pop = document.querySelector('.clean-datalist-popover:not(.hidden)');
      if (!pop) return [];
      return Array.from(pop.querySelectorAll('.clean-datalist-item')).map(el => (el.getAttribute('data-value') || el.innerText || '').trim());
    });
    assert(f1SuggestionsAfterF2Cleared.includes(chosenF2), `B.4.1 Setelah Footer 2 dihapus, saran "${chosenF2}" kembali tersedia pada Footer 1`);

    // B.5 Auto-shift: F1 dihapus saat F2 terisi -> F2 pindah ke F1, dan saran diperbarui
    // Aktifkan F2 lagi
    await page.click('#btn-add-card-footer-2');
    await page.waitForTimeout(200);
    await page.evaluate((val) => {
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      inpF2.value = val;
      inpF2.dispatchEvent(new Event('input', { bubbles: true }));
    }, 'Garansi Uang Kembali Jika Cacat');
    await page.waitForTimeout(200);

    // Hapus F1 untuk memicu auto-shift
    await page.evaluate(() => {
      const inpF1 = document.getElementById('input-card-footer-text-side');
      inpF1.value = '';
      inpF1.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(300);

    const stateAfterShift = await page.evaluate(() => {
      const s = ProductForm.getPrimaryState();
      return {
        f1: s.card_footer_text,
        f2: s.card_footer_2_text
      };
    });
    assert(stateAfterShift.f1 === 'Garansi Uang Kembali Jika Cacat', 'B.5.1 Auto-shift berhasil memindahkan teks F2 ke F1');
    assert(stateAfterShift.f2 === '', 'B.5.2 Footer 2 kembali kosong setelah dipindahkan');

    // Aktifkan F2 lagi dan periksa bahwa teks baru F1 tidak ada di saran F2
    await page.click('#btn-add-card-footer-2');
    await page.waitForTimeout(200);
    await page.click('#input-card-footer-2-text-side');
    await page.waitForTimeout(300);

    const f2SuggestionsAfterShift = await page.evaluate(() => {
      const pop = document.querySelector('.clean-datalist-popover:not(.hidden)');
      if (!pop) return [];
      return Array.from(pop.querySelectorAll('.clean-datalist-item')).map(el => (el.getAttribute('data-value') || el.innerText || '').trim());
    });
    assert(!f2SuggestionsAfterShift.includes('Garansi Uang Kembali Jika Cacat'), 'B.5.3 Saran Footer 2 mengecualikan teks baru Footer 1 hasil auto-shift');

    // =========================================================================
    // SECTION C: KATALOG IKON OUTLINE DAN SOLID/FILLED
    // =========================================================================
    console.log('\n--- SECTION C: KATALOG IKON OUTLINE & SOLID/FILLED ---');

    // C.1 Buka icon picker Footer 1
    await page.click('#btn-footer-icon-picker-side');
    await page.waitForTimeout(300);

    const pickerStats = await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-icon-picker-side');
      if (!menu) return { count: 0, hasOutlineHeader: false, hasSolidHeader: false };
      const items = menu.querySelectorAll('.btn-footer-icon-item');
      const text = menu.textContent || menu.innerText || '';
      return {
        count: items.length,
        hasOutlineHeader: text.includes('Ikon Garis') || text.includes('Outline'),
        hasSolidHeader: text.includes('Ikon Penuh') || text.includes('Solid')
      };
    });
    assert(pickerStats.count >= 40, `C.1.1 Icon picker menyediakan katalog lengkap (total item: ${pickerStats.count})`);
    assert(pickerStats.hasOutlineHeader, 'C.1.2 Header kategori "Ikon Garis (Outline)" ditampilkan');
    assert(pickerStats.hasSolidHeader, 'C.1.3 Header kategori "Ikon Penuh (Solid)" ditampilkan');

    // C.2 Verifikasi ikon outline lama dan baru ada
    const verifiedIcons = await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-icon-picker-side');
      if (!menu) return {};
      const ids = Array.from(menu.querySelectorAll('.btn-footer-icon-item')).map(b => b.getAttribute('data-icon-id'));
      return {
        hasTruck: ids.includes('truck'),
        hasShieldCheck: ids.includes('shield-check'),
        hasStar: ids.includes('star'),
        hasStarFill: ids.includes('star-fill'),
        hasHeart: ids.includes('heart'),
        hasHeartFill: ids.includes('heart-fill'),
        hasTruckFrontFill: ids.includes('truck-front-fill'),
        hasShieldFillCheck: ids.includes('shield-fill-check'),
        hasClockFill: ids.includes('clock-fill')
      };
    });
    assert(verifiedIcons.hasTruck, 'C.2.1 Ikon outline lama "truck" tersedia');
    assert(verifiedIcons.hasShieldCheck, 'C.2.2 Ikon outline lama "shield-check" tersedia');
    assert(verifiedIcons.hasStar, 'C.2.3 Ikon outline "star" tersedia');
    assert(verifiedIcons.hasStarFill, 'C.2.4 Ikon solid "star-fill" tersedia');
    assert(verifiedIcons.hasHeart, 'C.2.5 Ikon outline "heart" tersedia');
    assert(verifiedIcons.hasHeartFill, 'C.2.6 Ikon solid "heart-fill" tersedia');
    assert(verifiedIcons.hasTruckFrontFill, 'C.2.7 Ikon solid "truck-front-fill" tersedia');
    assert(verifiedIcons.hasShieldFillCheck, 'C.2.8 Ikon solid "shield-fill-check" tersedia');
    assert(verifiedIcons.hasClockFill, 'C.2.9 Ikon solid "clock-fill" tersedia');

    // C.3 Pilih ikon solid "star-fill" pada Footer 1
    await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-icon-picker-side');
      const starBtn = menu.querySelector('.btn-footer-icon-item[data-icon-id="star-fill"]');
      if (starBtn) starBtn.click();
    });
    await page.waitForTimeout(300);

    const f1SelectedIcon = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const previewBtn = document.getElementById('preview-footer-icon-side');
      return {
        stateIcon: state.footer_badge_icon,
        previewHtml: previewBtn ? previewBtn.innerHTML : ''
      };
    });
    assert(f1SelectedIcon.stateIcon === 'star-fill', `C.3.1 Ikon terpilih tersimpan sebagai "star-fill" (aktual: "${f1SelectedIcon.stateIcon}")`);
    assert(f1SelectedIcon.previewHtml.includes('bi-star-fill'), `C.3.2 Tombol picker merender class bi-star-fill (aktual: "${f1SelectedIcon.previewHtml}")`);

    // C.4 Live preview pada kartu produk merender ikon solid bi-star-fill
    const livePreviewF1Icon = await page.evaluate(() => {
      const card = document.getElementById('card-live-preview-box');
      return card ? card.innerHTML.includes('bi-star-fill') : false;
    });
    assert(livePreviewF1Icon, 'C.4.1 Pratinjau kartu (#card-live-preview-box) merender ikon solid "bi-star-fill"');

    // C.5 Buka icon picker Footer 2 -> star-fill dinonaktifkan karena dipakai Footer 1
    // Isi Footer 2 dulu agar icon picker F2 aktif
    await page.evaluate(() => {
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      inpF2.value = 'Promo Terbatas';
      inpF2.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(200);

    await page.click('#btn-footer-2-icon-picker-side');
    await page.waitForTimeout(300);

    const f2StarFillState = await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-2-icon-picker-side');
      const btn = menu ? menu.querySelector('.btn-footer-icon-item[data-icon-id="star-fill"]') : null;
      return {
        disabled: btn ? btn.disabled : false,
        title: btn ? btn.getAttribute('title') : ''
      };
    });
    assert(f2StarFillState.disabled === true, 'C.5.1 Ikon "star-fill" dinonaktifkan pada Footer 2 karena digunakan oleh Footer 1');
    assert(f2StarFillState.title.includes('Digunakan pada footer lainnya'), `C.5.2 Title peringatan ditampilkan ("${f2StarFillState.title}")`);

    // C.6 Pilih ikon lain untuk Footer 2: "heart-fill"
    await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-2-icon-picker-side');
      const heartBtn = menu.querySelector('.btn-footer-icon-item[data-icon-id="heart-fill"]');
      if (heartBtn) heartBtn.click();
    });
    await page.waitForTimeout(300);

    const f2SelectedIcon = await page.evaluate(() => {
      const state = ProductForm.getPrimaryState();
      const previewBtn = document.getElementById('preview-footer-2-icon-side');
      const card = document.getElementById('card-live-preview-box');
      return {
        f1Icon: state.footer_badge_icon,
        f2Icon: state.footer_2_badge_icon,
        previewHtml: previewBtn ? previewBtn.innerHTML : '',
        cardHasHeart: card ? card.innerHTML.includes('bi-heart-fill') : false,
        cardHasStar: card ? card.innerHTML.includes('bi-star-fill') : false
      };
    });
    assert(f2SelectedIcon.f1Icon === 'star-fill', 'C.6.1 Ikon Footer 1 tetap "star-fill"');
    assert(f2SelectedIcon.f2Icon === 'heart-fill', 'C.6.2 Ikon Footer 2 tersimpan sebagai "heart-fill"');
    assert(f2SelectedIcon.cardHasStar, 'C.6.3 Pratinjau kartu menampilkan ikon F1 (star-fill)');
    assert(f2SelectedIcon.cardHasHeart, 'C.6.4 Pratinjau kartu menampilkan ikon F2 (heart-fill)');

    // =========================================================================
    // SECTION D: OTOMATISASI KONTROL IKON DAN WARNA
    // =========================================================================
    console.log('\n--- SECTION D: OTOMATISASI KONTROL IKON & WARNA ---');

    // D.1 Saat teks Footer 1 dikosongkan (dan F2 juga dikosongkan terlebih dahulu):
    await page.click('#btn-remove-card-footer-2');
    await page.waitForTimeout(200);
    // Kosongkan F1
    await page.evaluate(() => {
      const inpF1 = document.getElementById('input-card-footer-text-side');
      inpF1.value = '';
      inpF1.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(300);

    const f1DisabledControls = await page.evaluate(() => {
      const btnIcon = document.getElementById('btn-footer-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-bg-hex-side');
      const bgColor = document.getElementById('cfg-footer-bg-color-side');
      const textHex = document.getElementById('cfg-footer-text-hex-side');
      const textColor = document.getElementById('cfg-footer-text-color-side');
      return {
        iconDisabled: btnIcon ? btnIcon.disabled : false,
        bgHexDisabled: bgHex ? bgHex.disabled : false,
        bgColorDisabled: bgColor ? bgColor.disabled : false,
        textHexDisabled: textHex ? textHex.disabled : false,
        textColorDisabled: textColor ? textColor.disabled : false
      };
    });
    assert(f1DisabledControls.iconDisabled, 'D.1.1 Tombol Ikon Footer 1 nonaktif saat teks kosong');
    assert(f1DisabledControls.bgHexDisabled, 'D.1.2 Input Hex Warna Latar Footer 1 nonaktif saat teks kosong');
    assert(f1DisabledControls.bgColorDisabled, 'D.1.3 Input Color Warna Latar Footer 1 nonaktif saat teks kosong');
    assert(f1DisabledControls.textHexDisabled, 'D.1.4 Input Hex Warna Teks Footer 1 nonaktif saat teks kosong');
    assert(f1DisabledControls.textColorDisabled, 'D.1.5 Input Color Warna Teks Footer 1 nonaktif saat teks kosong');

    // D.2 Isi Footer 1 dengan teks valid -> seluruh kontrol langsung aktif
    await page.evaluate(() => {
      const inpF1 = document.getElementById('input-card-footer-text-side');
      inpF1.value = 'Garansi Toko Aktif';
      inpF1.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(300);

    const f1EnabledControls = await page.evaluate(() => {
      const btnIcon = document.getElementById('btn-footer-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-bg-hex-side');
      const bgColor = document.getElementById('cfg-footer-bg-color-side');
      const textHex = document.getElementById('cfg-footer-text-hex-side');
      const textColor = document.getElementById('cfg-footer-text-color-side');
      return {
        iconDisabled: btnIcon ? btnIcon.disabled : true,
        bgHexDisabled: bgHex ? bgHex.disabled : true,
        bgColorDisabled: bgColor ? bgColor.disabled : true,
        textHexDisabled: textHex ? textHex.disabled : true,
        textColorDisabled: textColor ? textColor.disabled : true
      };
    });
    assert(!f1EnabledControls.iconDisabled, 'D.2.1 Tombol Ikon Footer 1 aktif setelah teks valid');
    assert(!f1EnabledControls.bgHexDisabled, 'D.2.2 Input Hex Warna Latar Footer 1 aktif setelah teks valid');
    assert(!f1EnabledControls.bgColorDisabled, 'D.2.3 Input Color Warna Latar Footer 1 aktif setelah teks valid');
    assert(!f1EnabledControls.textHexDisabled, 'D.2.4 Input Hex Warna Teks Footer 1 aktif setelah teks valid');
    assert(!f1EnabledControls.textColorDisabled, 'D.2.5 Input Color Warna Teks Footer 1 aktif setelah teks valid');

    // D.3 Aktifkan Footer 2 saat teksnya masih kosong -> kontrol Footer 2 nonaktif
    await page.click('#btn-add-card-footer-2');
    await page.waitForTimeout(300);

    const f2EmptyControls = await page.evaluate(() => {
      const btnIcon = document.getElementById('btn-footer-2-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-2-bg-hex-side');
      const textHex = document.getElementById('cfg-footer-2-text-hex-side');
      return {
        iconDisabled: btnIcon ? btnIcon.disabled : false,
        bgHexDisabled: bgHex ? bgHex.disabled : false,
        textHexDisabled: textHex ? textHex.disabled : false
      };
    });
    assert(f2EmptyControls.iconDisabled, 'D.3.1 Tombol Ikon Footer 2 nonaktif saat teks Footer 2 masih kosong');
    assert(f2EmptyControls.bgHexDisabled, 'D.3.2 Input Warna Latar Footer 2 nonaktif saat teks Footer 2 masih kosong');
    assert(f2EmptyControls.textHexDisabled, 'D.3.3 Input Warna Teks Footer 2 nonaktif saat teks Footer 2 masih kosong');

    // D.4 Isi teks Footer 2 -> seluruh kontrol Footer 2 aktif
    await page.evaluate(() => {
      const inpF2 = document.getElementById('input-card-footer-2-text-side');
      inpF2.value = 'Bahan Ramah Lingkungan';
      inpF2.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(300);

    const f2FilledControls = await page.evaluate(() => {
      const btnIcon = document.getElementById('btn-footer-2-icon-picker-side');
      const bgHex = document.getElementById('cfg-footer-2-bg-hex-side');
      const textHex = document.getElementById('cfg-footer-2-text-hex-side');
      return {
        iconDisabled: btnIcon ? btnIcon.disabled : true,
        bgHexDisabled: bgHex ? bgHex.disabled : true,
        textHexDisabled: textHex ? textHex.disabled : true
      };
    });
    assert(!f2FilledControls.iconDisabled, 'D.4.1 Tombol Ikon Footer 2 aktif setelah teks diisi');
    assert(!f2FilledControls.bgHexDisabled, 'D.4.2 Input Warna Latar Footer 2 aktif setelah teks diisi');
    assert(!f2FilledControls.textHexDisabled, 'D.4.3 Input Warna Teks Footer 2 aktif setelah teks diisi');

    // =========================================================================
    // SECTION E: PENGUJIAN RESPONSIVITAS (MOBILE, TABLET, DESKTOP)
    // =========================================================================
    console.log('\n--- SECTION E: PENGUJIAN RESPONSIVITAS & OVERFLOW ---');

    const viewports = [
      { name: 'Mobile 375x812', width: 375, height: 812 },
      { name: 'Mobile 390x844', width: 390, height: 844 },
      { name: 'Tablet 768x1024', width: 768, height: 1024 },
      { name: 'Desktop 1280x800', width: 1280, height: 800 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(300);

      const overflowCheck = await page.evaluate(() => {
        const docW = document.documentElement.clientWidth;
        const scrollW = document.documentElement.scrollWidth;
        const card2 = document.getElementById('card-step1-card-info');
        const card2W = card2 ? card2.getBoundingClientRect().width : 0;
        return {
          hasHorizontalOverflow: scrollW > docW,
          card2Visible: card2W > 0,
          card2Width: card2W
        };
      });
      assert(!overflowCheck.hasHorizontalOverflow, `E.${vp.name}: Tidak ada horizontal overflow halaman (scrollW <= clientW)`);
      assert(overflowCheck.card2Visible, `E.${vp.name}: Card 2 terlihat proporsional (lebar: ${Math.round(overflowCheck.card2Width)}px)`);
    }

    // Kembalikan viewport desktop
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);

    // =========================================================================
    // SECTION F: BEBAS ERROR JAVASCRIPT & ID DUPLIKAT
    // =========================================================================
    console.log('\n--- SECTION F: BEBAS ERROR JAVASCRIPT & ID DUPLIKAT ---');

    assert(jsErrors.length === 0, `F.1 Bebas error JavaScript pada konsol (ditemukan: ${jsErrors.length})`);
    if (jsErrors.length > 0) {
      console.error('JS Errors:', jsErrors);
    }

    const duplicateIds = await page.evaluate(() => {
      const card2 = document.getElementById('card-step1-card-info');
      if (!card2) return [];
      const ids = {};
      const dupes = [];
      card2.querySelectorAll('[id]').forEach(el => {
        const id = el.id;
        if (ids[id]) dupes.push(id);
        else ids[id] = true;
      });
      return [...new Set(dupes)];
    });
    assert(duplicateIds.length === 0, `F.2 Bebas ID duplikat pada Card 2 (duplikat: ${duplicateIds.join(', ') || 'tidak ada'})`);

  } catch (err) {
    console.error('Test Execution Error:', err);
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
}

runTestSuite();
