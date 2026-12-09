const assert = require('assert');
const Utils = require('../js/utils.js');

console.log('Testing sanitizeProductDescriptionHtml in utils.js:');

// 1. Plain text with newlines
const plain = 'Baris 1\n\nBaris 2 dengan baris baru\nBaris 3';
const plainResult = Utils.sanitizeProductDescriptionHtml(plain);
assert(plainResult.includes('<p>Baris 1</p>'), 'Paragraf pertama harus dibuat');
assert(plainResult.includes('<p>Baris 2 dengan baris baru<br>Baris 3</p>'), 'Line break tunggal harus jadi br');

// 2. Safe HTML tags
const safe = '<p><b>Tebal</b> <i>Miring</i> <u>Garis Bawah</u> <s>Coret</s></p><ul><li>Item 1</li><li>Item 2</li></ul>';
const safeResult = Utils.sanitizeProductDescriptionHtml(safe);
assert(safeResult.includes('<b>Tebal</b>'), 'Tag bold harus dipertahankan');
assert(safeResult.includes('<i>Miring</i>'), 'Tag italic harus dipertahankan');
assert(safeResult.includes('<ul><li>Item 1</li>'), 'List harus dipertahankan');

// 3. XSS attack: Script tag
const xssScript = '<script>alert("xss")</script><p>Aman</p>';
const scriptResult = Utils.sanitizeProductDescriptionHtml(xssScript);
assert(!scriptResult.includes('script'), 'Tag script harus dihapus');
assert(!scriptResult.includes('alert'), 'Isi script harus dihapus');
assert(scriptResult.includes('Aman'), 'Konten aman harus tersisa');

// 4. XSS attack: Onclick event
const xssEvent = '<p onclick="alert(1)" onmouseover="stealCookie()">Teks</p>';
const eventResult = Utils.sanitizeProductDescriptionHtml(xssEvent);
assert(!eventResult.includes('onclick'), 'onclick harus dihapus');
assert(!eventResult.includes('onmouseover'), 'onmouseover harus dihapus');

// 5. XSS attack: Javascript link
const xssLink = '<a href="javascript:alert(1)">Klik Ini</a>';
const linkResult = Utils.sanitizeProductDescriptionHtml(xssLink);
assert(!linkResult.includes('javascript:'), 'javascript URL harus dihapus');

// 6. Heading H1 & H2 tags
const headings = '<h1>Judul Utama</h1><h2>Subjudul</h2><p>Paragraf</p>';
const headingsResult = Utils.sanitizeProductDescriptionHtml(headings);
assert(headingsResult.includes('<h1>Judul Utama</h1>'), 'Tag h1 harus dipertahankan');
assert(headingsResult.includes('<h2>Subjudul</h2>'), 'Tag h2 harus dipertahankan');

// 7. Inline heading classes
const inlineH = '<p>Normal <span class="text-h1">Besar</span> dan <span class="text-h2">Sedang</span></p>';
const inlineResult = Utils.sanitizeProductDescriptionHtml(inlineH);
assert(inlineResult.includes('class="text-h1"'), 'Class text-h1 harus dipertahankan');
assert(inlineResult.includes('class="text-h2"'), 'Class text-h2 harus dipertahankan');

console.log('Sanitizer tests passed 100%!');
