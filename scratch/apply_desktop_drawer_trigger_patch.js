const fs = require('fs');

console.log('=== APPLYING DESKTOP DRAWER TRIGGER PATCH WITH CRLF NORMALIZATION ===');

// 1. Update css/admin.css
let cssRaw = fs.readFileSync('css/admin.css', 'utf8');
const isCrlf = cssRaw.includes('\r\n');
let css = cssRaw.replace(/\r\n/g, '\n');

const oldCssTarget = `/* Kunci Posisi Fixed Sidebar Preview Desktop */
@media (min-width: 1024px) {
  #desktop-preview-sidebar {
    position: fixed !important;
    right: 0 !important;
    left: auto !important;
    top: 4rem !important;
    bottom: 0 !important;
    height: calc(100vh - 4rem) !important;
    width: 320px !important;
    z-index: 35 !important;
    box-shadow: none !important;
  }

  #desktop-preview-sidebar.translate-x-full {
    transform: translateX(100%) !important;
  }

  #desktop-preview-sidebar.translate-x-0 {
    transform: translateX(0) !important;
  }

  /* Sembunyikan mutlak Mobile Preview Drawer & FAB di layar Desktop */
  #mobile-preview-sheet,
  #mobile-preview-backdrop,
  #btn-fab-live-preview {
    display: none !important;
  }
}

@media (min-width: 1280px) {
  #desktop-preview-sidebar {
    width: 340px !important;
  }
}

@media (max-width: 1023.98px) {

  #desktop-preview-sidebar,
  #btn-expand-preview-sidebar {
    display: none !important;
  }`;

const newCssReplacement = `/* Kunci Posisi Fixed Sidebar Preview Desktop */
@media (min-width: 1024px) {
  #desktop-preview-sidebar {
    position: fixed !important;
    right: 0 !important;
    left: auto !important;
    top: 4rem !important;
    bottom: 0 !important;
    height: calc(100vh - 4rem) !important;
    width: 320px !important;
    z-index: 35 !important;
    box-shadow: none !important;
    overflow: visible !important;
  }

  #desktop-preview-sidebar.translate-x-full {
    transform: translateX(100%) !important;
  }

  #desktop-preview-sidebar.translate-x-0 {
    transform: translateX(0) !important;
  }

  /* Sembunyikan mutlak Mobile Preview Drawer & FAB di layar Desktop */
  #mobile-preview-sheet,
  #mobile-preview-backdrop,
  #btn-fab-live-preview {
    display: none !important;
  }

  /* Sembunyikan Pemicu Desktop Lama di Layar Desktop (>= 1024px) */
  #btn-expand-preview-sidebar,
  #btn-subnav-toggle-preview,
  #btn-toggle-preview-sidebar {
    display: none !important;
  }

  /* Tombol Pemicu Terpadu Desktop Dock (Buka/Tutup) */
  .desktop-preview-dock-trigger,
  #btn-dock-toggle-preview {
    position: absolute !important;
    left: -32px !important;
    top: calc(50vh - 4rem) !important;
    transform: translateY(-50%) !important;
    width: 32px !important;
    height: 52px !important;
    z-index: 50 !important;
    background-color: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    border-right: none !important;
    border-radius: 8px 0 0 8px !important;
    box-shadow: -3px 0 8px rgba(0, 0, 0, 0.05) !important;
    cursor: pointer !important;
    color: #64748b !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 !important;
    outline: none !important;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease !important;
  }

  .desktop-preview-dock-trigger:hover,
  #btn-dock-toggle-preview:hover {
    background-color: #f8fafc !important;
    color: var(--color-primary, #0e281f) !important;
    border-color: #cbd5e1 !important;
    box-shadow: -4px 0 12px rgba(0, 0, 0, 0.08) !important;
  }

  .desktop-preview-dock-trigger:hover svg,
  #btn-dock-toggle-preview:hover svg {
    color: var(--color-primary, #0e281f) !important;
  }

  .desktop-preview-dock-trigger:active,
  #btn-dock-toggle-preview:active {
    transform: translateY(-50%) scale(0.96) !important;
  }
}

@media (min-width: 1280px) {
  #desktop-preview-sidebar {
    width: 340px !important;
  }
}

@media (max-width: 1023.98px) {

  #desktop-preview-sidebar,
  #btn-expand-preview-sidebar,
  #btn-dock-toggle-preview,
  .desktop-preview-dock-trigger {
    display: none !important;
  }`;

if (!css.includes(oldCssTarget)) {
  console.error('Target not found in css/admin.css after normalization!');
  process.exit(1);
}

css = css.replace(oldCssTarget, newCssReplacement);
fs.writeFileSync('css/admin.css', isCrlf ? css.replace(/\n/g, '\r\n') : css, 'utf8');
console.log('Updated css/admin.css successfully.');

// 2. Update js/product-form.js
let jsRaw = fs.readFileSync('js/product-form.js', 'utf8');
const isJsCrlf = jsRaw.includes('\r\n');
let js = jsRaw.replace(/\r\n/g, '\n');

// A. Insert getDockPreviewToggleSvg & syncDockPreviewToggleButtonState right before function renderForm()
const renderFormTarget = `  function renderForm() {
    syncThemeCSSVariables();`;

const dockHelperFunctions = `  function getDockPreviewToggleSvg(isOpen) {
    if (isOpen) {
      // Panel drawer is OPEN -> chevrons point right >> indicating collapse/close to the right
      return \`<svg data-lucide="chevrons-right" class="w-4 h-4 text-slate-500 group-hover:text-[var(--color-primary)] transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline></svg>\`;
    } else {
      // Panel drawer is CLOSED -> chevrons point left << indicating expand/open to the left
      return \`<svg data-lucide="chevrons-left" class="w-4 h-4 text-slate-500 group-hover:text-[var(--color-primary)] transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>\`;
    }
  }

  function syncDockPreviewToggleButtonState(isOpen) {
    const btnDock = document.getElementById('btn-dock-toggle-preview');
    const iconContainer = document.getElementById('btn-dock-toggle-preview-icon');
    if (btnDock) {
      const titleText = isOpen ? 'Tutup Pratinjau' : 'Buka Pratinjau';
      btnDock.title = titleText;
      btnDock.setAttribute('aria-label', titleText);
      btnDock.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (!primaryState.is_active) {
        btnDock.classList.add('hidden');
        btnDock.style.display = 'none';
      } else {
        btnDock.classList.remove('hidden');
        btnDock.style.display = '';
      }
    }
    if (iconContainer) {
      iconContainer.innerHTML = getDockPreviewToggleSvg(isOpen);
    }
  }

  function renderForm() {
    syncThemeCSSVariables();`;

if (!js.includes(renderFormTarget)) {
  console.error('renderFormTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(renderFormTarget, dockHelperFunctions);
console.log('Added helper functions to js/product-form.js.');

// B. Insert #btn-dock-toggle-preview inside <aside id="desktop-preview-sidebar">
const asideMarkupTarget = `        <!-- DESKTOP FIXED OFF-CANVAS PREVIEW SIDEBAR (DOCK KANAN SEJATI) -->
        <aside id="desktop-preview-sidebar" class="fixed right-0 top-16 h-[calc(100vh-4rem)] w-[320px] xl:w-[340px] bg-white border-l border-slate-200 shadow-none z-30 flex flex-col transition-transform duration-300 ease-in-out max-lg:hidden \${isLivePreviewOpen && primaryState.is_active ? 'translate-x-0' : 'translate-x-full'}" style="\${currentStep === 1 ? \`background-color: \${getThemeBodyColor()};\` : ''}">

          <!-- Sticky Header Sidebar: Step 1 ([Pratinjau] vs [Desain Kartu]) vs Step 2 ([Pratinjau] vs [Uji Coba]) -->`;

const asideMarkupReplacement = `        <!-- DESKTOP FIXED OFF-CANVAS PREVIEW SIDEBAR (DOCK KANAN SEJATI) -->
        <aside id="desktop-preview-sidebar" class="fixed right-0 top-16 h-[calc(100vh-4rem)] w-[320px] xl:w-[340px] bg-white border-l border-slate-200 shadow-none z-30 flex flex-col transition-transform duration-300 ease-in-out max-lg:hidden \${isLivePreviewOpen && primaryState.is_active ? 'translate-x-0' : 'translate-x-full'}" style="\${currentStep === 1 ? \`background-color: \${getThemeBodyColor()};\` : ''}">

          <!-- Unified Desktop Dock Drawer Toggle Tab (Step 1 & Step 2 Identik) -->
          <button type="button" id="btn-dock-toggle-preview" class="desktop-preview-dock-trigger hidden lg:flex items-center justify-center cursor-pointer select-none group" title="\${isLivePreviewOpen ? 'Tutup Pratinjau' : 'Buka Pratinjau'}" aria-label="\${isLivePreviewOpen ? 'Tutup Pratinjau' : 'Buka Pratinjau'}" aria-expanded="\${isLivePreviewOpen ? 'true' : 'false'}" style="\${!primaryState.is_active ? 'display: none !important;' : ''}">
            <span id="btn-dock-toggle-preview-icon" class="flex items-center justify-center pointer-events-none transition-transform duration-150 group-hover:scale-110">
              \${isLivePreviewOpen ? getDockPreviewToggleSvg(true) : getDockPreviewToggleSvg(false)}
            </span>
          </button>

          <!-- Sticky Header Sidebar: Step 1 ([Pratinjau] vs [Desain Kartu]) vs Step 2 ([Pratinjau] vs [Uji Coba]) -->`;

if (!js.includes(asideMarkupTarget)) {
  console.error('asideMarkupTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(asideMarkupTarget, asideMarkupReplacement);
console.log('Added dock button markup to js/product-form.js.');

// C. Update setSidebarState and updateSubnavPreviewButtonState
const updateSubnavTarget = `    updateSubnavPreviewButtonState = function (isOpen) {
      const btn = document.getElementById('btn-subnav-toggle-preview');
      const btnExpand = document.getElementById('btn-expand-preview-sidebar');
      const subnavFixed = document.getElementById('step2-subnav-fixed');

      if (isOpen) {`;

const updateSubnavReplacement = `    updateSubnavPreviewButtonState = function (isOpen) {
      const btn = document.getElementById('btn-subnav-toggle-preview');
      const btnExpand = document.getElementById('btn-expand-preview-sidebar');
      const subnavFixed = document.getElementById('step2-subnav-fixed');

      syncDockPreviewToggleButtonState(isOpen);

      if (isOpen) {`;

if (!js.includes(updateSubnavTarget)) {
  console.error('updateSubnavTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(updateSubnavTarget, updateSubnavReplacement);

const setSidebarStateTarget = `      updateSubnavPreviewButtonState(isOpen);
    }`;

const setSidebarStateReplacement = `      syncDockPreviewToggleButtonState(isOpen);
      updateSubnavPreviewButtonState(isOpen);
    }`;

if (!js.includes(setSidebarStateTarget)) {
  console.error('setSidebarStateTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(setSidebarStateTarget, setSidebarStateReplacement);
console.log('Updated setSidebarState and updateSubnavPreviewButtonState.');

// D. Bind click listener in bindFormEvents
const bindEventsTarget = `    if (btnToggleSidebar) {
      btnToggleSidebar.addEventListener('click', () => setSidebarState(false));
    }`;

const bindEventsReplacement = `    const btnDockToggle = document.getElementById('btn-dock-toggle-preview');
    if (btnDockToggle) {
      btnDockToggle.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof setSidebarState === 'function') {
          setSidebarState(!isLivePreviewOpen);
        } else if (typeof ProductForm.setSidebarState === 'function') {
          ProductForm.setSidebarState(!isLivePreviewOpen);
        }
      };
    }

    if (btnToggleSidebar) {
      btnToggleSidebar.addEventListener('click', () => setSidebarState(false));
    }`;

if (!js.includes(bindEventsTarget)) {
  console.error('bindEventsTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(bindEventsTarget, bindEventsReplacement);

// E. Add document click delegation around line 34812
const docClickTarget = `    // Delegasi Klik File Picker & Aksi Galeri (Berlaku global di level document)
    document.addEventListener('click', (e) => {
      // 0. Tombol Pratinjau di bar Sub-Navbar Step 2`;

const docClickReplacement = `    // Delegasi Klik File Picker & Aksi Galeri (Berlaku global di level document)
    document.addEventListener('click', (e) => {
      // Pemicu Drawer Preview Desktop Terpadu (#btn-dock-toggle-preview)
      const dockToggleBtn = e.target.closest('#btn-dock-toggle-preview');
      if (dockToggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof setSidebarState === 'function') {
          setSidebarState(!isLivePreviewOpen);
        } else if (typeof ProductForm.setSidebarState === 'function') {
          ProductForm.setSidebarState(!isLivePreviewOpen);
        }
        return;
      }

      // 0. Tombol Pratinjau di bar Sub-Navbar Step 2`;

if (!js.includes(docClickTarget)) {
  console.error('docClickTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(docClickTarget, docClickReplacement);

// F. Expose helpers in ProductForm exports
const exportTarget = `    ProductForm.setSidebarState = setSidebarState;
    ProductForm.updateStorefrontVisibility = updateStorefrontVisibility;
    ProductForm.updateSubnavPreviewButtonState = updateSubnavPreviewButtonState;`;

const exportReplacement = `    ProductForm.setSidebarState = setSidebarState;
    ProductForm.updateStorefrontVisibility = updateStorefrontVisibility;
    ProductForm.updateSubnavPreviewButtonState = updateSubnavPreviewButtonState;
    ProductForm.syncDockPreviewToggleButtonState = syncDockPreviewToggleButtonState;
    ProductForm.getDockPreviewToggleSvg = getDockPreviewToggleSvg;`;

if (!js.includes(exportTarget)) {
  console.error('exportTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(exportTarget, exportReplacement);

fs.writeFileSync('js/product-form.js', isJsCrlf ? js.replace(/\n/g, '\r\n') : js, 'utf8');
console.log('Updated js/product-form.js successfully.');
