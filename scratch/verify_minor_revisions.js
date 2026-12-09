const fs = require('fs');

console.log('=== STARTING REVISI MINOR VERIFICATION SUITE ===\n');

const jsCode = fs.readFileSync('d:/pos-songer-creative/js/product-form.js', 'utf8');

let passedTests = 0;
let totalTests = 0;

function assertTest(condition, name, details = '') {
  totalTests++;
  if (condition) {
    console.log(`  ✓ [PASS] ${name}`);
    passedTests++;
  } else {
    console.error(`  ✗ [FAIL] ${name}: ${details}`);
  }
}

// ----------------------------------------------------
// 1. KONSISTENSI IKON TOOLTIP LAYANAN EXTRA
// ----------------------------------------------------
console.log('[SUITE 1] Konsistensi Ikon Tooltip Layanan Extra');

// Periksa tombol trigger variasi mode
const extraSecBlock = jsCode.substring(
  jsCode.indexOf('id="extra-service-section"'),
  jsCode.indexOf('<!-- Kartu Layanan Extras (Jika Aktif) -->')
);
assertTest(
  extraSecBlock.includes('btn-help-popover') &&
  !extraSecBlock.includes('rounded-full bg-slate-100') &&
  !extraSecBlock.includes('border border-slate-200 shadow-2xs'),
  'Ikon tooltip pada tombol + Layanan Extra (mode variasi) tidak memiliki background bulat, border, maupun shadow'
);

// Periksa tombol trigger normal mode
const extraNormalBlock = jsCode.substring(
  jsCode.indexOf('id="extra-service-section-normal"'),
  jsCode.indexOf('<!-- Kartu Pengaktif & Konfigurasi Ukuran (P x L) tepat di bawah Layanan Extras pada Produk Tunggal -->')
);
assertTest(
  extraNormalBlock.includes('btn-help-popover') &&
  !extraNormalBlock.includes('rounded-full bg-slate-100') &&
  !extraNormalBlock.includes('border border-slate-200 shadow-2xs'),
  'Ikon tooltip pada tombol + Layanan Extra (produk tunggal) tidak memiliki background bulat, border, maupun shadow'
);

// Periksa kartu layanan extras
const extraCardBlock = jsCode.substring(
  jsCode.indexOf('id="card-extra-service"'),
  jsCode.indexOf('id="btn-close-extra-service"')
);
assertTest(
  extraCardBlock.includes('Layanan Extras</div>\n                <div class="group relative cursor-pointer inline-flex items-center text-slate-400 hover:text-slate-600 btn-help-popover"') ||
  (extraCardBlock.includes('Layanan Extras</div>') && extraCardBlock.includes('btn-help-popover')),
  'Ikon bantuan judul Layanan Extras menggunakan btn-help-popover standar tanpa background lingkaran'
);

// ----------------------------------------------------
// 2. TOOLTIP JUDUL VARIASI DAN EXTRAS
// ----------------------------------------------------
console.log('\n[SUITE 2] Tooltip Judul Variasi 1-4 dan Extras');

const exactJudulTooltip = 'Judul merupakan nama pilihan yang ditampilkan kepada pembeli. Gunakan nama yang singkat dan jelas agar variasi atau layanan tambahan mudah dikenali.';

// Variasi 1
assertTest(
  jsCode.includes(`renderVariationCard('tier1', 1, 'Variasi 1', 'Cth. Bahan Utama, Dll', 'label_tier_1', '${exactJudulTooltip}')`),
  'Judul Variasi 1 menggunakan teks tooltip standar yang ditentukan'
);

// Variasi 2
assertTest(
  jsCode.includes(`renderVariationCard('main', 2, 'Variasi 2', 'Cth. Toping, Dll', 'label_tier_2', '${exactJudulTooltip}')`),
  'Judul Variasi 2 menggunakan teks tooltip standar yang ditentukan'
);

// Variasi 3
assertTest(
  jsCode.includes(`renderVariationCard('extra_1', 3, 'Variasi 3', 'Cth. Toping, Dll', 'label_extra_1', '${exactJudulTooltip}')`),
  'Judul Variasi 3 menggunakan teks tooltip standar yang ditentukan'
);

// Variasi 4
assertTest(
  jsCode.includes(`renderVariationCard('extra_2', 4, 'Variasi 4', 'Cth. Toping, Dll', 'label_extra_2', '${exactJudulTooltip}')`),
  'Judul Variasi 4 menggunakan teks tooltip standar yang ditentukan'
);

// Judul Layanan Extra (pada input-var-label-extra3)
const extraJudulInputBlock = jsCode.substring(
  jsCode.indexOf('id="input-var-label-extra3"'),
  jsCode.indexOf('id="card-extra-service" + 2000') || jsCode.indexOf('Opsi</div>\n            </div>\n\n            <!-- Sisi Kanan')
);
assertTest(
  extraJudulInputBlock.includes(exactJudulTooltip) && extraJudulInputBlock.includes('btn-help-popover'),
  'Judul Layanan Extra menggunakan teks tooltip yang sama persis dan class btn-help-popover'
);

// ----------------------------------------------------
// 3. BATAS MAKSIMAL NAMA OPSI VARIASI: 20 KARAKTER
// ----------------------------------------------------
console.log('\n[SUITE 3] Batas Maksimal Nama Opsi Variasi (20 Karakter)');

// Check maxlength attribute on materials (Variasi 1)
assertTest(
  /mat-input[^>]*data-field="name"[^>]*maxlength="20"|data-field="name"[^>]*maxlength="20"[^>]*mat-input/.test(jsCode),
  'Input Nama Opsi Variasi 1 memiliki atribut maxlength="20"'
);

// Check maxlength attribute on finishings (Variasi 2, 3, 4)
assertTest(
  /fin-input[^>]*data-field="name"[^>]*maxlength="20"|data-field="name"[^>]*maxlength="20"[^>]*fin-input/.test(jsCode),
  'Input Nama Opsi Variasi 2, 3, 4 memiliki atribut maxlength="20"'
);

// Check maxlength attribute on extras (remains 15)
assertTest(
  /data-field="name"[^>]*maxlength="15"/.test(jsCode),
  'Input Nama Opsi Layanan Extras tetap mempertahankan batas maxlength="15"'
);

// Check validateOptionField validation logic
assertTest(
  jsCode.includes("const maxLen = (tier === 'extra_3') ? 15 : 20;") &&
  jsCode.includes("setError(`Opsi yang kamu masukkan terlalu panjang. Silakan masukkan nilai antara 1-${maxLen} karakter`);"),
  'validateOptionField membatasi variasi 1-4 maksimal 20 karakter dan extras maksimal 15 karakter'
);

// Check refreshOptionDuplicateErrors
assertTest(
  jsCode.includes("const maxLen = (tier === 'extra_3') ? 15 : 20;") &&
  jsCode.includes("if (val.length > maxLen) {"),
  'refreshOptionDuplicateErrors menggunakan batas 20 karakter untuk variasi dan 15 untuk extras'
);

// Check validateForm for Variasi 1
assertTest(
  jsCode.includes("} else if (nameVal.length > 20) {\n          addError(`Variasi 1 (Opsi ke-${idx + 1}): Nama opsi maksimal 20 karakter.`") ||
  /nameVal\.length\s*>\s*20[\s\S]*?Variasi 1[\s\S]*?maksimal 20 karakter/.test(jsCode),
  'validateForm membatasi Variasi 1 maksimal 20 karakter'
);

// Check validateForm for Variasi 2, 3, 4
assertTest(
  /const maxLen = isExtra3 \? 15 : 20;[\s\S]*?nameVal\.length > maxLen[\s\S]*?maksimal \$\{maxLen\} karakter/.test(jsCode),
  'validateForm membatasi Variasi 2-4 maksimal 20 karakter dan Extras maksimal 15 karakter'
);

// Check main submit validation for Variasi 1
assertTest(
  /m\.name\.trim\(\)\.length\s*>\s*20[\s\S]*?nilai antara 1-20 karakter/.test(jsCode),
  'Submit validation membatasi Variasi 1 maksimal 20 karakter'
);

// Check main submit validation for Variasi 2, 3, 4
assertTest(
  /const maxLen = isExtra3 \? 15 : 20;[\s\S]*?f\.name\.trim\(\)\.length > maxLen[\s\S]*?nilai antara 1-\$\{maxLen\} karakter/.test(jsCode),
  'Submit validation membatasi Variasi 2-4 maksimal 20 karakter dan Extras maksimal 15 karakter'
);

// Check that custom labels remain 15
assertTest(
  jsCode.includes('id="char-count-label-1"') && jsCode.includes('0/15'),
  'Batas karakter Label Khusus tetap 15 karakter (tidak berubah)'
);

// Check that product name remains 150
assertTest(
  jsCode.includes('name-char-count') && jsCode.includes('150'),
  'Batas karakter Nama Produk tetap 150 karakter (tidak berubah)'
);

console.log('\n======================================================');
console.log(`RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
console.log('======================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}

