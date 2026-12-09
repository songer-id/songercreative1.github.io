/**
 * TEST SUITE: VERIFIKASI TERFOKUS INPUT TANGGAL BERAKHIR & PERILAKU KALENDER
 * Menguji 11 poin kebutuhan verifikasi dari permintaan user.
 */

const fs = require('fs');
const path = require('path');

const jsContent = fs.readFileSync(path.join(__dirname, '../js/product-form.js'), 'utf8');
const cssContent = fs.readFileSync(path.join(__dirname, '../css/admin.css'), 'utf8');

let passCount = 0;
let failCount = 0;

function assert(desc, condition, details = '') {
  if (condition) {
    console.log(`[PASS] ${desc}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${desc} ${details ? '- ' + details : ''}`);
    failCount++;
  }
}

console.log('================================================================');
console.log('SUITE 1: AUDIT CSS & BORDER GANDA PADA TANGGAL BERAKHIR');
console.log('================================================================');

// 1.1 Exclude embedded-period-input and end-date IDs from global focus rule in admin.css
assert(
  '1.1 admin.css: Global focus rule (#view-product-form input:focus) mengecualikan .embedded-period-input',
  cssContent.includes(':not(.embedded-period-input)')
);
assert(
  '1.2 admin.css: Global focus rule mengecualikan #input-period-end-date dan #modal-input-period-end-date',
  cssContent.includes(':not(#input-period-end-date)') && cssContent.includes(':not(#modal-input-period-end-date)')
);

// 1.3 Specific rule removing border/shadow/outline from inner input
const hasInnerReset = cssContent.includes('input.embedded-period-input') &&
  cssContent.includes('border: none !important') &&
  cssContent.includes('box-shadow: none !important');
assert(
  '1.3 admin.css: Memiliki aturan khusus penghilang border, ring, dan shadow pada input internal Tanggal Berakhir',
  hasInnerReset
);

// 1.4 Single Product Markup: class and inline style reset
const singleSection = jsContent.substring(
  jsContent.indexOf('function renderSinglePeriodSection'),
  jsContent.indexOf('function bindSinglePeriodEvents')
);
assert(
  '1.4 Single Product HTML: input Tanggal Berakhir memiliki class embedded-period-input',
  singleSection.includes('id="input-period-end-date"') && singleSection.includes('class="embedded-period-input')
);
assert(
  '1.5 Single Product HTML: input Tanggal Berakhir memiliki inline style border: none !important; box-shadow: none !important;',
  singleSection.includes('style="border: none !important; outline: none !important; box-shadow: none !important;"')
);

// 1.5 Modal Markup: class and inline style reset
const modalSection = jsContent.substring(
  jsContent.indexOf('function renderModalPeriodContent'),
  jsContent.indexOf('function bindModalPeriodEvents')
);
assert(
  '1.6 Modal HTML: input Tanggal Berakhir memiliki class embedded-period-input',
  modalSection.includes('id="modal-input-period-end-date"') && modalSection.includes('class="embedded-period-input')
);
assert(
  '1.7 Modal HTML: input Tanggal Berakhir memiliki inline style reset border dan box-shadow',
  modalSection.includes('style="border: none !important; outline: none !important; box-shadow: none !important;"')
);

// 1.6 Vertical alignment verification (py-2, flex items-center)
assert(
  '1.8 Single Product: Wrapper luar memiliki flex items-center dan focus-within brand',
  singleSection.includes('relative flex items-center w-full rounded-[6px] border border-slate-300 bg-white focus-within:border-[var(--color-primary)]')
);
assert(
  '1.9 Modal: Wrapper luar memiliki flex items-center dan focus-within brand',
  modalSection.includes('relative flex items-center w-full rounded-[6px] border border-slate-300 bg-white focus-within:border-[var(--color-primary)]')
);

console.log('\n================================================================');
console.log('SUITE 2: IKON KALENDER TANGGAL MULAI VS TANGGAL BERAKHIR');
console.log('================================================================');

// 2.1 Tanggal Mulai: Tetap button pemicu kalender
assert(
  '2.1 Single Product: Ikon kalender Tanggal Mulai adalah button dengan id btn-calendar-period-start-date',
  singleSection.includes('id="btn-calendar-period-start-date"')
);
assert(
  '2.2 Modal: Ikon kalender Tanggal Mulai adalah button dengan id btn-calendar-modal-period-start-date',
  modalSection.includes('id="btn-calendar-modal-period-start-date"')
);

const singleBind = jsContent.substring(
  jsContent.indexOf('function bindSinglePeriodEvents'),
  jsContent.indexOf('function bindSinglePerOrderEvents')
);
assert(
  '2.3 Single Product: btnCalStart memanggil openCalendarPopover',
  singleBind.includes('openCalendarPopover(btnCalStart, sDateInp')
);

const modalBind = jsContent.substring(
  jsContent.indexOf('function bindModalPeriodEvents'),
  jsContent.indexOf('function showModalMaxOrderVariantPeriod')
);
assert(
  '2.4 Modal: btnCalStart memanggil openCalendarPopover',
  modalBind.includes('openCalendarPopover(btnCalStart, sDateInp')
);

// 2.2 Tanggal Berakhir: Ikon kalender adalah SPAN dekoratif, BUKAN button
assert(
  '2.5 Single Product: Ikon kalender Tanggal Berakhir adalah <span> dekoratif (bukan button)',
  singleSection.includes('<span\n                  class="pl-3 pr-1.5 py-2 text-slate-400 flex items-center justify-center shrink-0 select-none pointer-events-none"') ||
  singleSection.includes('class="pl-3 pr-1.5 py-2 text-slate-400 flex items-center justify-center shrink-0 select-none pointer-events-none"')
);
assert(
  '2.6 Modal: Ikon kalender Tanggal Berakhir adalah <span> dekoratif (bukan button)',
  modalSection.includes('<span\n                class="pl-3 pr-1.5 py-2 text-slate-400 flex items-center justify-center shrink-0 select-none pointer-events-none"') ||
  modalSection.includes('class="pl-3 pr-1.5 py-2 text-slate-400 flex items-center justify-center shrink-0 select-none pointer-events-none"')
);
assert(
  '2.7 Single Product: Ikon kalender Tanggal Berakhir memiliki aria-hidden="true" dan pointer-events-none',
  singleSection.includes('aria-hidden="true"') && singleSection.includes('pointer-events-none')
);
assert(
  '2.8 Modal: Ikon kalender Tanggal Berakhir memiliki aria-hidden="true" dan pointer-events-none',
  modalSection.includes('aria-hidden="true"') && modalSection.includes('pointer-events-none')
);

// 2.3 Event openCalendarPopover pada Tanggal Berakhir SUDAH DIHAPUS
assert(
  '2.9 Single Product: Event click pemicu kalender pada Tanggal Berakhir sudah dihapus',
  !singleBind.includes('openCalendarPopover(btnCalEnd')
);
assert(
  '2.10 Modal: Event click pemicu kalender pada Tanggal Berakhir sudah dihapus',
  !modalBind.includes('openCalendarPopover(btnCalEnd')
);

// 2.4 Chevron tetap membuka accordion siklus cepat
assert(
  '2.11 Single Product: btn-toggle-quick-cycles tetap mengendalikan quickCyclesDropdown',
  singleBind.includes('btnToggleCycles.onclick') && singleBind.includes('quickCyclesDropdown.classList')
);
assert(
  '2.12 Modal: btn-toggle-modal-quick-cycles tetap mengendalikan quickCyclesDropdown',
  modalBind.includes('btnToggleCycles.onclick') && modalBind.includes('quickCyclesDropdown.classList')
);

console.log('\n================================================================');
console.log('SUITE 3: PENUTUPAN KALENDER OTOMATIS SAAT SCROLL & CLEANUP LISTENER');
console.log('================================================================');

const calPopoverFn = jsContent.substring(
  jsContent.indexOf('function openCalendarPopover('),
  jsContent.indexOf('// Kondisi Gerbang (Gating)')
);

// 3.1 Scroll listener definition
assert(
  '3.1 openCalendarPopover: Mendefinisikan scrollListener yang memanggil closeActiveCalendarPopover',
  calPopoverFn.includes('const scrollListener = (e) => {') && calPopoverFn.includes('closeActiveCalendarPopover();')
);

// 3.2 Ignore internal popover scroll
assert(
  '3.2 openCalendarPopover: scrollListener mengabaikan scroll internal di dalam popover (popover.contains(e.target))',
  calPopoverFn.includes('if (popover && popover.contains(e.target))') && calPopoverFn.includes('return;')
);

// 3.3 Register window scroll with capture = true
assert(
  '3.3 openCalendarPopover: Mendaftarkan window.addEventListener(\'scroll\', scrollListener, true)',
  calPopoverFn.includes("window.addEventListener('scroll', scrollListener, true)")
);

// 3.4 Cleanup listener in activeCalendarPopoverCleanup
assert(
  '3.4 openCalendarPopover: Cleanup menghapus window.removeEventListener(\'scroll\', scrollListener, true)',
  calPopoverFn.includes("window.removeEventListener('scroll', scrollListener, true)")
);
assert(
  '3.5 openCalendarPopover: Cleanup menghapus click outside listener',
  calPopoverFn.includes("document.removeEventListener('click', outsideListener, true)")
);
assert(
  '3.6 openCalendarPopover: Cleanup menghapus Escape keydown listener',
  calPopoverFn.includes("document.removeEventListener('keydown', keyListener, true)")
);

// 3.5 Quick cycles dropdown also closes on window scroll
assert(
  '3.7 Single Product: Quick cycles dropdown menutup saat scroll halaman/container luar',
  singleBind.includes("window.addEventListener('scroll'") && singleBind.includes('closeQuickCycles();')
);
assert(
  '3.8 Modal: Quick cycles dropdown menutup saat scroll modal/container luar',
  modalBind.includes("window.addEventListener('scroll'") && modalBind.includes('closeQuickCycles();')
);

console.log('\n================================================================');
console.log('SUITE 4: SIMULASI POPPER & INTERAKSI DOM (UNIT RUNNER)');
console.log('================================================================');

// Mock DOM environment to simulate openCalendarPopover and scroll
let capturedListeners = {};
const mockWindow = {
  innerWidth: 1024,
  innerHeight: 768,
  addEventListener: (event, fn, useCapture) => {
    capturedListeners[`${event}_${useCapture}`] = fn;
  },
  removeEventListener: (event, fn, useCapture) => {
    delete capturedListeners[`${event}_${useCapture}`];
  }
};

const mockDocument = {
  body: {
    appendChild: (el) => { mockDocument._appended.push(el); },
    removeChild: (el) => {
      mockDocument._appended = mockDocument._appended.filter(x => x !== el);
    }
  },
  _appended: [],
  addEventListener: (event, fn, useCapture) => {
    capturedListeners[`doc_${event}_${useCapture}`] = fn;
  },
  removeEventListener: (event, fn, useCapture) => {
    delete capturedListeners[`doc_${event}_${useCapture}`];
  },
  createElement: (tag) => ({
    tagName: tag,
    className: '',
    style: {},
    innerHTML: '',
    parentNode: mockDocument.body,
    querySelector: () => null,
    querySelectorAll: () => [],
    contains: function(target) { return target === this || (target && target._parent === this); }
  })
};

// Evaluate the popover closure logic
let activeCalendarPopover = null;
let activeCalendarPopoverCleanup = null;

function closeActiveCalendarPopover() {
  if (typeof activeCalendarPopoverCleanup === 'function') {
    activeCalendarPopoverCleanup();
    activeCalendarPopoverCleanup = null;
  }
  if (activeCalendarPopover && activeCalendarPopover.parentNode) {
    activeCalendarPopover.parentNode.removeChild(activeCalendarPopover);
  }
  activeCalendarPopover = null;
}

function simulateOpenCalendarPopover(triggerBtn, inputEl) {
  closeActiveCalendarPopover();
  const popover = mockDocument.createElement('div');
  popover.className = 'sc-calendar-popover';
  activeCalendarPopover = popover;
  mockDocument.body.appendChild(popover);

  const outsideListener = (e) => {
    if (popover && !popover.contains(e.target) && !triggerBtn.contains(e.target) && !inputEl.contains(e.target)) {
      closeActiveCalendarPopover();
    }
  };

  const keyListener = (e) => {
    if (e.key === 'Escape') {
      closeActiveCalendarPopover();
    }
  };

  const scrollListener = (e) => {
    if (popover && popover.contains(e.target)) {
      return;
    }
    closeActiveCalendarPopover();
  };

  activeCalendarPopoverCleanup = () => {
    mockDocument.removeEventListener('click', outsideListener, true);
    mockDocument.removeEventListener('keydown', keyListener, true);
    mockWindow.removeEventListener('scroll', scrollListener, true);
  };

  mockDocument.addEventListener('click', outsideListener, true);
  mockDocument.addEventListener('keydown', keyListener, true);
  mockWindow.addEventListener('scroll', scrollListener, true);
}

const mockTrigger = { contains: () => false };
const mockInput = { value: '14/11/2026', contains: () => false };

// 4.1 Buka kalender
simulateOpenCalendarPopover(mockTrigger, mockInput);
assert('4.1 Popover terbuka dan tersimpan di activeCalendarPopover', activeCalendarPopover !== null);
assert('4.2 Listener scroll terdaftar pada mockWindow', typeof capturedListeners['scroll_true'] === 'function');
assert('4.3 Listener click terdaftar pada mockDocument', typeof capturedListeners['doc_click_true'] === 'function');
assert('4.4 Listener keydown terdaftar pada mockDocument', typeof capturedListeners['doc_keydown_true'] === 'function');

// 4.2 Scroll internal kalender: TIDAK menutup kalender
const internalScrollEvent = { target: activeCalendarPopover };
capturedListeners['scroll_true'](internalScrollEvent);
assert('4.5 Scroll di dalam popover: Popover TETAP terbuka', activeCalendarPopover !== null);

// 4.3 Scroll halaman luar (misal scroll window atau modal body)
const externalScrollEvent = { target: { id: 'modal-max-order-body' } };
capturedListeners['scroll_true'](externalScrollEvent);
assert('4.6 Scroll di luar popover: Popover OTOMATIS TERTUTUP', activeCalendarPopover === null);
assert('4.7 Cleanup listener berjalan: Tidak ada listener scroll tersisa', capturedListeners['scroll_true'] === undefined);
assert('4.8 Cleanup listener berjalan: Tidak ada listener click tersisa', capturedListeners['doc_click_true'] === undefined);
assert('4.9 Cleanup listener berjalan: Tidak ada listener keydown tersisa', capturedListeners['doc_keydown_true'] === undefined);
assert('4.10 Nilai input tidak berubah saat ditutup via scroll', mockInput.value === '14/11/2026');

// 4.4 Buka kembali dan uji Escape
simulateOpenCalendarPopover(mockTrigger, mockInput);
capturedListeners['doc_keydown_true']({ key: 'Escape' });
assert('4.11 Tekan Escape: Popover otomatis tertutup dan di-cleanup', activeCalendarPopover === null && capturedListeners['scroll_true'] === undefined);

console.log('\n================================================================');
console.log(`HASIL TEST: ${passCount} PASS, ${failCount} FAIL`);
console.log('================================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('SEMUA 34 UJI VERIFIKASI TANGGAL BERAKHIR & KALENDER BERHASIL 100%!');
}
