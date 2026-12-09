const fs = require('fs');

let pf = fs.readFileSync('js/product-form.js', 'utf8');
const isCrlf = pf.includes('\r\n');
const eol = isCrlf ? '\r\n' : '\n';

function safeReplace(str, target, replacement) {
  const normPf = pf.replace(/\r\n/g, '\n');
  const normTarget = target.replace(/\r\n/g, '\n');
  if (!normPf.includes(normTarget)) {
    throw new Error('Target not found:\n' + normTarget.slice(0, 100));
  }
  const normReplacement = replacement.replace(/\r\n/g, '\n');
  const replaced = normPf.replace(normTarget, normReplacement);
  pf = isCrlf ? replaced.replace(/\n/g, '\r\n') : replaced;
}

// 1. Update Step 1 Cancel button
safeReplace(pf,
  `<button type="button" id="btn-step-1-cancel" class="px-5 py-2.5 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5">`,
  `<button type="button" id="btn-step-1-cancel" class="px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5" style="background-color: #ffffff; color: var(--color-primary);">`
);

// 2. Update Desktop FAB Pratinjau
safeReplace(pf,
  `<button type="button" id="btn-expand-preview-sidebar" class="\${(isLivePreviewOpen || !primaryState.is_active || currentStep !== 1) ? 'hidden' : 'hidden lg:flex'} btn-primary-brand fixed right-6 bottom-6 z-25 text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold transition-all duration-200 cursor-pointer select-none active:scale-95 group" title="Buka Pratinjau">`,
  `<button type="button" id="btn-expand-preview-sidebar" class="\${(isLivePreviewOpen || !primaryState.is_active || currentStep !== 1) ? 'hidden' : 'hidden lg:flex'} btn-primary-brand fixed right-6 bottom-6 z-25 text-white px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 text-xs font-bold transition-all duration-200 cursor-pointer select-none active:scale-95 group" title="Buka Pratinjau">`
);

// 3. Update Mobile FAB Pratinjau
safeReplace(pf,
  `<button type="button" id="btn-fab-live-preview" class="btn-primary-brand lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 active:scale-95 text-white px-3.5 py-2 rounded-full shadow-lg flex items-center gap-1.5 text-xs font-bold transition-all duration-200 cursor-pointer select-none">`,
  `<button type="button" id="btn-fab-live-preview" class="btn-primary-brand lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 active:scale-95 text-white px-3.5 py-2 rounded-lg shadow-lg flex items-center gap-1.5 text-xs font-bold transition-all duration-200 cursor-pointer select-none">`
);

// 4. Update getPreviewHeaderHtml (tabs border-radius)
safeReplace(pf,
  `          <div class="inline-flex p-0.5 rounded-xl bg-slate-200/80 border border-slate-200 text-xs font-bold w-full">
            <button type="button" id="btn-step1-tab-preview\${suffix}" class="flex-1 py-1 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${!isDesign ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${!isDesign ? 'color: var(--color-primary);' : ''}">
              <span>Pratinjau</span>
            </button>
            <button type="button" id="btn-step1-tab-design\${suffix}" class="flex-1 py-1 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${isDesign ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${isDesign ? 'color: var(--color-primary);' : ''}">
              <span>Desain Kartu</span>
            </button>
          </div>`,
  `          <div class="preview-tab-pill-container inline-flex p-0.5 rounded-lg bg-slate-200/80 border border-slate-200 text-xs font-bold w-full">
            <button type="button" id="btn-step1-tab-preview\${suffix}" class="flex-1 py-1 px-2.5 rounded-md text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${!isDesign ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${!isDesign ? 'color: var(--color-primary);' : ''}">
              <span>Pratinjau</span>
            </button>
            <button type="button" id="btn-step1-tab-design\${suffix}" class="flex-1 py-1 px-2.5 rounded-md text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${isDesign ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${isDesign ? 'color: var(--color-primary);' : ''}">
              <span>Desain Kartu</span>
            </button>
          </div>`
);

safeReplace(pf,
  `          <div class="inline-flex p-0.5 rounded-xl bg-slate-200/80 border border-slate-200 text-xs font-bold w-full">
            <button type="button" id="btn-preview-mode-passive\${suffix}" class="flex-1 py-1 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${!isTest ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${!isTest ? 'color: var(--color-primary);' : ''}">
              <span>Pratinjau</span>
            </button>
            <button type="button" id="btn-preview-mode-test\${suffix}" class="flex-1 py-1 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${isTest ? 'btn-primary-brand text-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${isTest ? 'background-color: var(--color-primary);' : ''}">
              <span>Uji Coba</span>
            </button>
          </div>`,
  `          <div class="preview-tab-pill-container inline-flex p-0.5 rounded-lg bg-slate-200/80 border border-slate-200 text-xs font-bold w-full">
            <button type="button" id="btn-preview-mode-passive\${suffix}" class="flex-1 py-1 px-2.5 rounded-md text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${!isTest ? 'bg-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${!isTest ? 'color: var(--color-primary);' : ''}">
              <span>Pratinjau</span>
            </button>
            <button type="button" id="btn-preview-mode-test\${suffix}" class="flex-1 py-1 px-2.5 rounded-md text-[11px] font-bold flex items-center justify-center transition cursor-pointer \${isTest ? 'btn-primary-brand text-white shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'}" style="\${isTest ? 'background-color: var(--color-primary);' : ''}">
              <span>Uji Coba</span>
            </button>
          </div>`
);

// 5. Update Step 2 Prev & Save Draft buttons
safeReplace(pf,
  `<button type="button" id="btn-step-2-prev" class="px-5 py-2.5 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center gap-2 cursor-pointer">`,
  `<button type="button" id="btn-step-2-prev" class="px-5 py-2.5 border-0 rounded-md text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-2 cursor-pointer" style="background-color: #ffffff; color: var(--color-primary);">`
);

safeReplace(pf,
  `<button type="button" id="btn-save-draft" class="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-none transition flex items-center gap-2 cursor-pointer">`,
  `<button type="button" id="btn-save-draft" class="px-5 py-2.5 rounded-md border-0 bg-white hover:bg-slate-50 text-xs font-bold shadow-none transition flex items-center gap-2 cursor-pointer" style="color: var(--color-primary);">`
);

// 6. Update step-2 helper class toggles in updateProductCardLivePreview
safeReplace(pf,
  `      if (customSectionDesk) customSectionDesk.classList.add('hidden');
      if (customSectionMob) customSectionMob.classList.add('hidden');
    }

    syncCardAccordionDOM();`,
  `      if (customSectionDesk) customSectionDesk.classList.add('hidden');
      if (customSectionMob) customSectionMob.classList.add('hidden');
    }

    const deskPreviewBody = document.getElementById('desktop-preview-body');
    const mobPreviewBody = document.getElementById('mobile-preview-body');
    const mobPreviewSheet = document.getElementById('mobile-preview-sheet');
    if (currentStep === 2) {
      if (deskPreviewBody) deskPreviewBody.classList.add('preview-body-step2');
      if (mobPreviewBody) mobPreviewBody.classList.add('preview-body-step2');
      if (mobPreviewSheet) mobPreviewSheet.classList.add('preview-sheet-step2');
    } else {
      if (deskPreviewBody) deskPreviewBody.classList.remove('preview-body-step2');
      if (mobPreviewBody) mobPreviewBody.classList.remove('preview-body-step2');
      if (mobPreviewSheet) mobPreviewSheet.classList.remove('preview-sheet-step2');
    }

    syncCardAccordionDOM();`
);

fs.writeFileSync('js/product-form.js', pf, 'utf8');
console.log('js/product-form.js successfully patched!');
