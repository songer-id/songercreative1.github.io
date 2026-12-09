const fs = require('fs');

let code = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = code.includes('\r\n');
const EOL = isCRLF ? '\r\n' : '\n';

// 1. Definisikan blok footer di Step 1
const step1FooterBlock = [
  '                    <!-- Input 7: Pengaturan Label Footer (Khusus Model C) -->',
  '                    <div id="section-step1-input7-footers" class="${primaryState.card_variant === \'C\' ? \'space-y-4\' : \'hidden\'}">',
  '                      <hr class="border-slate-100" />',
  '                      <div id="accordion-group-footer" class="border border-slate-200 rounded-lg overflow-hidden bg-white">',
  '                        <button type="button" id="btn-accordion-footer" aria-expanded="${Boolean(cardAccordionState.footer)}" aria-controls="accordion-body-footer" class="card-accordion-trigger w-full flex items-center justify-between px-3 py-2.5 bg-slate-50/70 hover:bg-slate-100/80 transition cursor-pointer text-left select-none" data-group="footer">',
  '                          <span class="flex items-center gap-1.5 text-xs font-semibold text-slate-800">',
  '                            <i class="bi bi-layers text-emerald-600"></i>',
  '                            <span>Footer Kartu</span>',
  '                            <span class="text-[9px] font-normal px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded font-mono ml-1">Detail</span>',
  '                          </span>',
  '                          <i id="accordion-icon-footer" class="bi bi-chevron-down text-slate-400 text-xs transition-transform duration-200 ${cardAccordionState.footer ? \'rotate-180\' : \'\'}"></i>',
  '                        </button>',
  '                        <div id="accordion-body-footer" class="${cardAccordionState.footer ? \'\' : \'hidden\'} p-3 border-t border-slate-100 space-y-2.5" role="region" aria-labelledby="btn-accordion-footer">',
  '                          <!-- Strip 1 -->',
  '                          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">',
  '                            <div class="text-[10px] font-normal text-slate-700 flex items-center gap-1">',
  '                              <i data-lucide="panel-bottom" class="w-3 h-3 text-[var(--color-primary)]"></i> Strip 1 (Atas)',
  '                            </div>',
  '                            <div>',
  '                              <div class="flex items-center justify-between mb-0.5">',
  '                                <label for="input-card-footer-text-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider">Label Footer 1 *</label>',
  '                                <span id="footer-text-char-count-side" class="text-[9px] font-mono text-slate-400 font-normal">${getUnicodeLength(primaryState.card_footer_text)}/32</span>',
  '                              </div>',
  '                              <div class="relative w-full clean-datalist-wrapper">',
  '                                <input type="text" id="input-card-footer-text-side" list="footer-texts-history-list" data-datalist-id="footer-texts-history-list" autocomplete="off" placeholder="Tersedia berbagai Variasi" maxlength="32" value="${escapeHtml(primaryState.card_footer_text || \'\')}" class="clean-datalist-input w-full px-2.5 pr-8 py-1.5 text-xs rounded-md border border-slate-200 focus:border-[var(--color-primary)] outline-none bg-white font-normal" />',
  '                              </div>',
  '                              <div id="error-card-footer-text-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg">Label Footer 1 wajib diisi.</span></div>',
  '                            </div>',
  '                            <div class="grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1fr)] max-[350px]:grid-cols-1 gap-2">',
  '                              <!-- Ikon Footer 1 -->',
  '                              <div>',
  '                                <label class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Ikon</label>',
  '                                <div class="relative" id="container-footer-icon-picker-side">',
  '                                  <button type="button" id="btn-footer-icon-picker-side" aria-haspopup="true" aria-expanded="false" class="w-14 h-7 px-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs font-normal text-slate-700 transition cursor-pointer select-none" title="Pilih Ikon Footer 1">',
  '                                    <span id="preview-footer-icon-side" class="flex items-center justify-center shrink-0">',
  '                                      ${(primaryState.footer_badge_icon && primaryState.footer_badge_icon !== \'none\') ? `<i data-lucide="${escapeHtml(primaryState.footer_badge_icon)}" class="w-3.5 h-3.5"></i>` : `<i class="bi bi-slash-circle text-slate-400 text-xs"></i>`}',
  '                                    </span>',
  '                                    <i class="bi bi-chevron-down text-[10px] text-slate-400 shrink-0 ml-0.5"></i>',
  '                                  </button>',
  '                                  <div id="menu-footer-icon-picker-side" class="hidden absolute left-0 top-full mt-1 z-30 w-56 max-w-[calc(100vw-3rem)] p-2 bg-white rounded-lg shadow-xl border border-slate-200" role="menu">',
  '                                    <div class="text-[10px] font-normal text-slate-500 mb-1.5 px-0.5 flex items-center justify-between">',
  '                                      <span>Pilih Ikon</span>',
  '                                      <span class="text-[9px] font-normal text-slate-400">24 ikon</span>',
  '                                    </div>',
  '                                    <div class="grid grid-cols-6 gap-1 max-h-48 overflow-y-auto p-0.5" id="grid-footer-icon-picker-side">',
  '                                      ${renderFooterIconGridHtml(getEffectiveFooterIconId(primaryState.card_footer_text, primaryState.footer_badge_icon, \'truck\'), \'footer-1-side\', getEffectiveFooterIconId(primaryState.card_footer_2_text, primaryState.footer_2_badge_icon, \'minus\'))}',
  '                                    </div>',
  '                                    <div id="notice-footer-icon-picker-side" class="hidden text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-1 mt-1.5 font-normal">Digunakan pada footer lainnya.</div>',
  '                                  </div>',
  '                                </div>',
  '                              </div>',
  '                              <div class="min-w-0">',
  '                                <label for="cfg-footer-bg-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Latar</label>',
  '                                <div class="flex items-center gap-1.5 min-w-0">',
  '                                  <input type="color" id="cfg-footer-bg-color-side" value="${primaryState.footer_bg_color || defThemeColor}" class="w-6 h-6 rounded cursor-pointer border-0 p-0 shrink-0" />',
  '                                  <input type="text" id="cfg-footer-bg-hex-side" value="${primaryState.footer_bg_color || defThemeColor}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />',
  '                                </div>',
  '                              </div>',
  '                              <div class="min-w-0">',
  '                                <label for="cfg-footer-text-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Teks</label>',
  '                                <div class="flex items-center gap-1.5 min-w-0">',
  '                                  <input type="color" id="cfg-footer-text-color-side" value="${primaryState.footer_text_color || \'#ffffff\'}" class="w-6 h-6 rounded cursor-pointer border-0 p-0 shrink-0" />',
  '                                  <input type="text" id="cfg-footer-text-hex-side" value="${primaryState.footer_text_color || \'#ffffff\'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />',
  '                                </div>',
  '                              </div>',
  '                            </div>',
  '                          </div>',
  '',
  '                          <!-- Strip 2 -->',
  '                          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">',
  '                            <div class="text-[10px] font-normal text-slate-700 flex items-center gap-1">',
  '                              <i data-lucide="panel-bottom" class="w-3 h-3 text-[var(--color-primary)]"></i> Strip 2 (Bawah, Opsional)',
  '                            </div>',
  '                            <div>',
  '                              <div class="flex items-center justify-between mb-0.5">',
  '                                <label for="input-card-footer-2-text-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider">Label Footer 2 (Opsional)</label>',
  '                                <span id="footer-2-text-char-count-side" class="text-[9px] font-mono text-slate-400 font-normal">${getUnicodeLength(primaryState.card_footer_2_text)}/32</span>',
  '                              </div>',
  '                              <div class="relative w-full clean-datalist-wrapper">',
  '                                <input type="text" id="input-card-footer-2-text-side" list="footer-texts-history-list" data-datalist-id="footer-texts-history-list" autocomplete="off" placeholder="Pengiriman Cepat" maxlength="32" value="${escapeHtml(primaryState.card_footer_2_text || \'\')}" class="clean-datalist-input w-full px-2.5 pr-8 py-1.5 text-xs rounded-md border border-slate-200 focus:border-[var(--color-primary)] outline-none bg-white font-normal" />',
  '                              </div>',
  '                              <div id="error-card-footer-2-text-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>',
  '                            </div>',
  '                            <div class="grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1fr)] max-[350px]:grid-cols-1 gap-2">',
  '                              <!-- Ikon Footer 2 -->',
  '                              <div>',
  '                                <label class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Ikon</label>',
  '                                <div class="relative" id="container-footer-2-icon-picker-side">',
  '                                  <button type="button" id="btn-footer-2-icon-picker-side" aria-haspopup="true" aria-expanded="false" class="w-14 h-7 px-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs font-normal text-slate-700 transition cursor-pointer select-none" title="Pilih Ikon Footer 2">',
  '                                    <span id="preview-footer-2-icon-side" class="flex items-center justify-center shrink-0">',
  '                                      ${(primaryState.footer_2_badge_icon && primaryState.footer_2_badge_icon !== \'none\') ? `<i data-lucide="${escapeHtml(primaryState.footer_2_badge_icon)}" class="w-3.5 h-3.5"></i>` : `<i class="bi bi-slash-circle text-slate-400 text-xs"></i>`}',
  '                                    </span>',
  '                                    <i class="bi bi-chevron-down text-[10px] text-slate-400 shrink-0 ml-0.5"></i>',
  '                                  </button>',
  '                                  <div id="menu-footer-2-icon-picker-side" class="hidden absolute left-0 bottom-full mb-1 z-30 w-56 max-w-[calc(100vw-3rem)] p-2 bg-white rounded-lg shadow-xl border border-slate-200" role="menu">',
  '                                    <div class="text-[10px] font-normal text-slate-500 mb-1.5 px-0.5 flex items-center justify-between">',
  '                                      <span>Pilih Ikon</span>',
  '                                      <span class="text-[9px] font-normal text-slate-400">24 ikon</span>',
  '                                    </div>',
  '                                    <div class="grid grid-cols-6 gap-1 max-h-48 overflow-y-auto p-0.5" id="grid-footer-2-icon-picker-side">',
  '                                      ${renderFooterIconGridHtml(getEffectiveFooterIconId(primaryState.card_footer_2_text, primaryState.footer_2_badge_icon, \'minus\'), \'footer-2-side\', getEffectiveFooterIconId(primaryState.card_footer_text, primaryState.footer_badge_icon, \'truck\'))}',
  '                                    </div>',
  '                                    <div id="notice-footer-2-icon-picker-side" class="hidden text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-1 mt-1.5 font-normal">Digunakan pada footer lainnya.</div>',
  '                                  </div>',
  '                                </div>',
  '                              </div>',
  '                              <div class="min-w-0">',
  '                                <label for="cfg-footer-2-bg-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Latar</label>',
  '                                <div class="flex items-center gap-1.5 min-w-0">',
  '                                  <input type="color" id="cfg-footer-2-bg-color-side" value="${primaryState.footer_2_bg_color || getSecondaryThemeColor()}" class="w-6 h-6 rounded cursor-pointer border-0 p-0 shrink-0" />',
  '                                  <input type="text" id="cfg-footer-2-bg-hex-side" value="${primaryState.footer_2_bg_color || getSecondaryThemeColor()}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />',
  '                                </div>',
  '                              </div>',
  '                              <div class="min-w-0">',
  '                                <label for="cfg-footer-2-text-hex-side" class="block text-[9px] font-normal text-slate-500 uppercase tracking-wider mb-0.5">Warna Teks</label>',
  '                                <div class="flex items-center gap-1.5 min-w-0">',
  '                                  <input type="color" id="cfg-footer-2-text-color-side" value="${primaryState.footer_2_text_color || \'#ffffff\'}" class="w-6 h-6 rounded cursor-pointer border-0 p-0 shrink-0" />',
  '                                  <input type="text" id="cfg-footer-2-text-hex-side" value="${primaryState.footer_2_text_color || \'#ffffff\'}" class="w-full min-w-0 px-1.5 py-0.5 text-[10px] font-mono font-normal border border-slate-200 rounded bg-white" />',
  '                                </div>',
  '                              </div>',
  '                            </div>',
  '                            <div id="error-card-footer-2-icon-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>',
  '                          </div>',
  '                        </div>',
  '                      </div>',
  '                    </div>'
].join(EOL);

// 1. Sisipkan step1FooterBlock di bawah section-step1-input6-labels
const step1TargetLines = [
  '                        <!-- Indikator Info Kapasitas Baris Label Pintar -->',
  '                        <div id="custom-labels-capacity-info" class="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 pt-1">',
  '                          ${getCustomLabelsCapacityMessage(primaryState.name, primaryState.custom_labels)}',
  '                        </div>',
  '                      </div>',
  '                    </div>'
].join(EOL);

if (!code.includes(step1TargetLines)) {
  console.error('step1TargetLines not found!');
  process.exit(1);
}

code = code.replace(step1TargetLines, step1TargetLines + EOL + EOL + step1FooterBlock);
console.log('1. Step 1 Footer block inserted successfully.');

// 2. Hapus accordion-group-footer dari Desktop drawer
const deskStartStr = `                <!-- Kelompok 5: Footer Kartu (Hanya Model C) -->${EOL}                <div id="accordion-group-footer"`;
const deskEndStr = `                      <div id="error-card-footer-2-icon-side" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>${EOL}                    </div>${EOL}                  </div>${EOL}                </div>`;

const idxDeskStart = code.indexOf(deskStartStr);
const idxDeskEnd = code.indexOf(deskEndStr);

if (idxDeskStart === -1 || idxDeskEnd === -1) {
  console.error('Desktop drawer footer bounds not found!', idxDeskStart, idxDeskEnd);
  process.exit(1);
}

code = code.slice(0, idxDeskStart) + code.slice(idxDeskEnd + deskEndStr.length);
console.log('2. Desktop drawer footer removed successfully.');

// 3. Hapus accordion-group-footer-mob dari Mobile drawer
const mobStartStr = `                <!-- Kelompok 5: Footer Kartu Mobile (Hanya Model C) -->${EOL}                <div id="accordion-group-footer-mob"`;
const mobEndStr = `                      <div id="error-card-footer-2-icon-mob" class="hidden text-[10px] text-red-600 font-normal mt-1 flex items-center gap-1"><i class="bi bi-exclamation-circle text-[10px]"></i><span class="error-msg"></span></div>${EOL}                    </div>${EOL}                  </div>${EOL}                </div>`;

const idxMobStart = code.indexOf(mobStartStr);
const idxMobEnd = code.indexOf(mobEndStr);

if (idxMobStart === -1 || idxMobEnd === -1) {
  console.error('Mobile drawer footer bounds not found!', idxMobStart, idxMobEnd);
  process.exit(1);
}

code = code.slice(0, idxMobStart) + code.slice(idxMobEnd + mobEndStr.length);
console.log('3. Mobile drawer footer removed successfully.');

// 4. Default accordion state footer: true (agar terbuka saat di Step 1)
code = code.replace(/cardAccordionState = \{\s*frame: true,\s*'text-info': false,\s*badge: false,\s*promo: false,\s*footer: false\s*\};/, `cardAccordionState = {
      frame: true,
      'text-info': false,
      badge: false,
      promo: false,
      footer: true
    };`);

code = code.replace(/let cardAccordionState = \{\s*frame: true,\s*'text-info': false,\s*badge: false,\s*promo: false,\s*footer: false\s*\};/, `let cardAccordionState = {
    frame: true,
    'text-info': false,
    badge: false,
    promo: false,
    footer: true
  };`);
console.log('4. cardAccordionState updated with footer: true.');

// 5. syncCardAccordionDOM: sinkronkan section-step1-input7-footers
const syncTarget = [
  '    const isModelC = primaryState.card_variant === \'C\';',
  '    const groupFooterDesk = document.getElementById(\'accordion-group-footer\');',
  '    const groupFooterMob = document.getElementById(\'accordion-group-footer-mob\');',
  '    if (groupFooterDesk) {',
  '      if (isModelC) groupFooterDesk.classList.remove(\'hidden\');',
  '      else groupFooterDesk.classList.add(\'hidden\');',
  '    }',
  '    if (groupFooterMob) {',
  '      if (isModelC) groupFooterMob.classList.remove(\'hidden\');',
  '      else groupFooterMob.classList.add(\'hidden\');',
  '    }'
].join(EOL);

const syncReplacement = [
  '    const isModelC = primaryState.card_variant === \'C\';',
  '    const groupFooterDesk = document.getElementById(\'accordion-group-footer\');',
  '    const groupFooterMob = document.getElementById(\'accordion-group-footer-mob\');',
  '    if (groupFooterDesk) {',
  '      if (isModelC) groupFooterDesk.classList.remove(\'hidden\');',
  '      else groupFooterDesk.classList.add(\'hidden\');',
  '    }',
  '    if (groupFooterMob) {',
  '      if (isModelC) groupFooterMob.classList.remove(\'hidden\');',
  '      else groupFooterMob.classList.add(\'hidden\');',
  '    }',
  '    const s1FooterSection = document.getElementById(\'section-step1-input7-footers\');',
  '    if (s1FooterSection) {',
  '      if (isModelC) {',
  '        s1FooterSection.classList.remove(\'hidden\');',
  '        s1FooterSection.classList.add(\'space-y-4\');',
  '      } else {',
  '        s1FooterSection.classList.add(\'hidden\');',
  '        s1FooterSection.classList.remove(\'space-y-4\');',
  '      }',
  '    }'
].join(EOL);

if (!code.includes(syncTarget)) {
  console.error('syncTarget not found!');
  process.exit(1);
}
code = code.replace(syncTarget, syncReplacement);
console.log('5. syncCardAccordionDOM updated.');

// 6. card_variant_radio switch: toggle section-step1-input7-footers
const radioTarget = [
  '      // Toggle Footer Section Visibility (Khusus Card Model 3 / C)',
  '      const footerSection = document.getElementById(\'section-card-footer-config\');',
  '      if (footerSection) {',
  '        if (variantCode === \'C\') {',
  '          footerSection.className = \'bg-white rounded-2xl border-2 border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500/10 shadow-xs p-5 space-y-4\';',
  '        } else {',
  '          footerSection.className = \'hidden\';',
  '        }',
  '      }'
].join(EOL);

const radioReplacement = [
  '      // Toggle Footer Section Visibility (Khusus Card Model 3 / C)',
  '      const footerSection = document.getElementById(\'section-card-footer-config\');',
  '      if (footerSection) {',
  '        if (variantCode === \'C\') {',
  '          footerSection.className = \'bg-white rounded-2xl border-2 border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500/10 shadow-xs p-5 space-y-4\';',
  '        } else {',
  '          footerSection.className = \'hidden\';',
  '        }',
  '      }',
  '      const s1FooterSec = document.getElementById(\'section-step1-input7-footers\');',
  '      if (s1FooterSec) {',
  '        if (variantCode === \'C\') {',
  '          s1FooterSec.classList.remove(\'hidden\');',
  '          s1FooterSec.classList.add(\'space-y-4\');',
  '        } else {',
  '          s1FooterSec.classList.add(\'hidden\');',
  '          s1FooterSec.classList.remove(\'space-y-4\');',
  '        }',
  '      }',
  '      if (variantCode === \'C\' && s1FooterSec && typeof bindCleanDatalistPopovers === \'function\') {',
  '        bindCleanDatalistPopovers(s1FooterSec);',
  '      }'
].join(EOL);

if (!code.includes(radioTarget)) {
  console.error('radioTarget not found!');
  process.exit(1);
}
code = code.replace(radioTarget, radioReplacement);
console.log('6. Card model radio switch updated.');

// 7. hasEnteredCardDesignTab = true pada perubahan footer
code = code.replace(/const syncF1Bg = \(val\) => \{/, 'const syncF1Bg = (val) => {\n      hasEnteredCardDesignTab = true;');
code = code.replace(/const syncF1TextCol = \(val\) => \{/, 'const syncF1TextCol = (val) => {\n      hasEnteredCardDesignTab = true;');
code = code.replace(/const syncF1Str = \(val\) => \{/, 'const syncF1Str = (val) => {\n      hasEnteredCardDesignTab = true;');
code = code.replace(/const syncF2Bg = \(val\) => \{/, 'const syncF2Bg = (val) => {\n      hasEnteredCardDesignTab = true;');
code = code.replace(/const syncF2TextCol = \(val\) => \{/, 'const syncF2TextCol = (val) => {\n      hasEnteredCardDesignTab = true;');
code = code.replace(/const syncF2Str = \(val\) => \{/, 'const syncF2Str = (val) => {\n      hasEnteredCardDesignTab = true;');

const selectIconTarget = [
  '      isFooterTouched = true;',
  '      if (stripNumber === 1) {'
].join(EOL);
const selectIconReplacement = [
  '      isFooterTouched = true;',
  '      hasEnteredCardDesignTab = true;',
  '      if (stripNumber === 1) {'
].join(EOL);

if (!code.includes(selectIconTarget)) {
  console.error('selectIconTarget not found!');
  process.exit(1);
}
code = code.replace(selectIconTarget, selectIconReplacement);
console.log('7. hasEnteredCardDesignTab wired to footer interactions.');

// 8. getFooterTargetEl: prioritaskan elemen Step 1
const getTargetsTarget = [
  '      const isMobFooterOpen = typeof isMobilePreviewSheetOpen === \'function\' ? isMobilePreviewSheetOpen() : false;',
  '      const getFooter1TargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'input-card-footer-text\') || document.getElementById(\'input-card-footer-text-side\');',
  '        return (isMobFooterOpen',
  '          ? (document.getElementById(\'input-card-footer-text-mob\') || document.getElementById(\'input-card-footer-text-side\'))',
  '          : (document.getElementById(\'input-card-footer-text-side\') || document.getElementById(\'input-card-footer-text-mob\'))) || document.getElementById(\'input-card-footer-text\');',
  '      };',
  '      const getFooter2TargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'input-card-footer-2-text\') || document.getElementById(\'input-card-footer-2-text-side\');',
  '        return (isMobFooterOpen',
  '          ? (document.getElementById(\'input-card-footer-2-text-mob\') || document.getElementById(\'input-card-footer-2-text-side\'))',
  '          : (document.getElementById(\'input-card-footer-2-text-side\') || document.getElementById(\'input-card-footer-2-text-mob\'))) || document.getElementById(\'input-card-footer-2-text\');',
  '      };',
  '      const getFooter2IconTargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'select-card-footer-2-icon\') || document.getElementById(\'btn-footer-2-icon-picker-side\');',
  '        return (isMobFooterOpen',
  '          ? (document.getElementById(\'btn-footer-2-icon-picker-mob\') || document.getElementById(\'btn-footer-2-icon-picker-side\'))',
  '          : (document.getElementById(\'btn-footer-2-icon-picker-side\') || document.getElementById(\'btn-footer-2-icon-picker-mob\'))) || document.getElementById(\'select-card-footer-2-icon\');',
  '      };'
].join(EOL);

const getTargetsReplacement = [
  '      const isMobFooterOpen = typeof isMobilePreviewSheetOpen === \'function\' ? isMobilePreviewSheetOpen() : false;',
  '      const getFooter1TargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'input-card-footer-text\') || document.getElementById(\'input-card-footer-text-side\');',
  '        return document.getElementById(\'input-card-footer-text-side\') || document.getElementById(\'input-card-footer-text\');',
  '      };',
  '      const getFooter2TargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'input-card-footer-2-text\') || document.getElementById(\'input-card-footer-2-text-side\');',
  '        return document.getElementById(\'input-card-footer-2-text-side\') || document.getElementById(\'input-card-footer-2-text\');',
  '      };',
  '      const getFooter2IconTargetEl = () => {',
  '        if (currentStep === 2) return document.getElementById(\'select-card-footer-2-icon\') || document.getElementById(\'btn-footer-2-icon-picker-side\');',
  '        return document.getElementById(\'btn-footer-2-icon-picker-side\') || document.getElementById(\'select-card-footer-2-icon\');',
  '      };'
].join(EOL);

if (!code.includes(getTargetsTarget)) {
  console.error('getTargetsTarget not found!');
  process.exit(1);
}
code = code.replace(getTargetsTarget, getTargetsReplacement);
console.log('8. getFooterTargetEl updated.');

// 9. Simpan file
fs.writeFileSync('js/product-form.js', code, 'utf8');
console.log('ALL PATCHES APPLIED TO js/product-form.js.');
