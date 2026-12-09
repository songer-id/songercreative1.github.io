const fs = require('fs');

const original = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = original.includes('\r\n');
let code = original.replace(/\r\n/g, '\n');

// 1. Tooltip 1 removal
const t1Target = `                <div class="flex items-center gap-1.5 pb-1">
                  <label for="input-normal-max-order" class="block text-xs font-bold text-slate-800">
                    Maksimal Jumlah Pembelian
                  </label>
                  <div class="group relative cursor-pointer inline-flex items-center text-slate-400 hover:text-slate-600 btn-help-popover" tabindex="0">
                    <i class="bi bi-question-circle text-xs"></i>
                    <div class="admin-help-tooltip hidden group-hover:block group-focus:block absolute left-5 top-0 z-50 w-72 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl pointer-events-none leading-relaxed">
                      Maks. jumlah pembelian diatur pada level produk. Pengaturan ini membatasi maks. jumlah produk yang dapat dibeli per pesanan atau per periode waktu tertentu.
                    </div>
                  </div>
                </div>`;

const t1Replacement = `                <div class="flex items-center gap-1.5 pb-1">
                  <label for="input-normal-max-order" class="block text-xs font-bold text-slate-800">
                    Maksimal Jumlah Pembelian
                  </label>
                </div>`;

if (!code.includes(t1Target)) {
  console.error('ERROR: t1Target not found');
  process.exit(1);
}
code = code.replace(t1Target, t1Replacement);
console.log('✓ Tooltip 1 removed');

// 2. Date helpers & calendar popover at line 1712
const dateHelpersTarget = `  // Helper: Tanggal & Waktu Lokal untuk Pengaturan Periode Maksimal Order
  function getTodayDateString() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return \`\${year}-\${month}-\${day}\`;
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return \`\${parts[2]}-\${parts[1]}-\${parts[0]}\`;
    }
    return dateStr;
  }

  function addDaysToDate(dateStr, days) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + days);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return \`\${year}-\${month}-\${day}\`;
  }`;

const dateHelpersReplacement = `  // Helper: Tanggal & Waktu Lokal (Zero Timezone Shift) untuk Pengaturan Periode Maksimal Order
  function parseLocalDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const parts = dateStr.trim().split('-');
    if (parts.length !== 3) return null;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    const dt = new Date(y, m, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
    return dt;
  }

  function formatLocalDate(d) {
    if (!d || !(d instanceof Date) || isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return \`\${year}-\${month}-\${day}\`;
  }

  function getTodayDateString() {
    return formatLocalDate(new Date());
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const parts = String(dateStr).trim().split('-');
    if (parts.length === 3) {
      return \`\${parts[2]}-\${parts[1]}-\${parts[0]}\`;
    }
    return dateStr;
  }

  function addDaysToDate(dateStr, days) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return '';
    dt.setDate(dt.getDate() + days);
    return formatLocalDate(dt);
  }

  function isValidRecurringEndDate(startDateStr, endDateStr, days) {
    if (!startDateStr || !endDateStr || !days || days < 1) return false;
    const s = parseLocalDate(startDateStr);
    const e = parseLocalDate(endDateStr);
    if (!s || !e) return false;
    const diffMs = e.getTime() - s.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
    const cycleCount = diffDays / days;
    return Number.isInteger(cycleCount) && cycleCount >= 2;
  }

  function getRecurringCycleCount(startDateStr, endDateStr, days) {
    if (!startDateStr || !endDateStr || !days || days < 1) return 0;
    const s = parseLocalDate(startDateStr);
    const e = parseLocalDate(endDateStr);
    if (!s || !e) return 0;
    const diffMs = e.getTime() - s.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
    const cycleCount = diffDays / days;
    return Number.isInteger(cycleCount) ? cycleCount : 0;
  }

  // Popover Kalender Shadcn-Style Berbasis Vanilla JS
  let activeCalendarPopover = null;

  function closeActiveCalendarPopover() {
    if (activeCalendarPopover && activeCalendarPopover.parentNode) {
      activeCalendarPopover.parentNode.removeChild(activeCalendarPopover);
    }
    activeCalendarPopover = null;
  }

  function openCalendarPopover(triggerBtn, inputEl, options = {}) {
    closeActiveCalendarPopover();

    const minDateStr = options.minDate || '';
    const allowedDates = options.allowedDates || null;
    const onSelect = options.onSelect || null;

    const initialDate = parseLocalDate(inputEl.value);
    const today = new Date();
    let viewYear = initialDate ? initialDate.getFullYear() : today.getFullYear();
    let viewMonth = initialDate ? initialDate.getMonth() : today.getMonth();
    const selectedDateStr = initialDate ? formatLocalDate(initialDate) : '';

    const popover = document.createElement('div');
    popover.className = 'sc-calendar-popover fixed z-[99999] bg-white border border-slate-200 rounded-[6px] shadow-xl p-3 w-72 text-slate-800 select-none font-sans text-xs';
    activeCalendarPopover = popover;

    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    function renderCalendarBody() {
      const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const todayStr = getTodayDateString();

      let yearOptions = '';
      const startYear = today.getFullYear() - 1;
      const endYear = today.getFullYear() + 10;
      for (let y = startYear; y <= endYear; y++) {
        yearOptions += \`<option value="\${y}" \${y === viewYear ? 'selected' : ''}>\${y}</option>\`;
      }

      let monthOptions = '';
      monthNames.forEach((name, idx) => {
        monthOptions += \`<option value="\${idx}" \${idx === viewMonth ? 'selected' : ''}>\${name}</option>\`;
      });

      let daysHtml = '';
      for (let i = 0; i < firstDayOfMonth; i++) {
        daysHtml += \`<div class="h-8"></div>\`;
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const cellDateStr = \`\${viewYear}-\${String(viewMonth + 1).padStart(2, '0')}-\${String(d).padStart(2, '0')}\`;
        const isSelected = selectedDateStr === cellDateStr;
        const isToday = todayStr === cellDateStr;

        let isDisabled = false;
        if (minDateStr && cellDateStr < minDateStr) {
          isDisabled = true;
        }
        if (allowedDates) {
          if (typeof allowedDates === 'function' && !allowedDates(cellDateStr)) {
            isDisabled = true;
          } else if (Array.isArray(allowedDates) && !allowedDates.includes(cellDateStr)) {
            isDisabled = true;
          }
        }

        if (isDisabled) {
          daysHtml += \`
            <div class="h-8 flex items-center justify-center text-slate-300 opacity-40 cursor-not-allowed text-[11px] font-normal">
              \${d}
            </div>
          \`;
        } else if (isSelected) {
          daysHtml += \`
            <button type="button" data-date="\${cellDateStr}" class="btn-cal-day h-8 w-8 mx-auto flex items-center justify-center bg-[var(--color-primary)] text-white font-bold rounded-[6px] shadow-xs cursor-pointer text-[11px] transition">
              \${d}
            </button>
          \`;
        } else if (isToday) {
          daysHtml += \`
            <button type="button" data-date="\${cellDateStr}" class="btn-cal-day h-8 w-8 mx-auto flex items-center justify-center border border-slate-300 text-slate-800 font-bold rounded-[6px] hover:bg-slate-100 cursor-pointer text-[11px] transition">
              \${d}
            </button>
          \`;
        } else {
          daysHtml += \`
            <button type="button" data-date="\${cellDateStr}" class="btn-cal-day h-8 w-8 mx-auto flex items-center justify-center text-slate-700 hover:bg-slate-100 font-medium rounded-[6px] cursor-pointer text-[11px] transition">
              \${d}
            </button>
          \`;
        }
      }

      popover.innerHTML = \`
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <button type="button" class="btn-cal-prev p-1 rounded-[6px] hover:bg-slate-100 text-slate-600 transition" aria-label="Bulan sebelumnya">
            <i class="bi bi-chevron-left text-xs"></i>
          </button>
          <div class="flex items-center gap-1.5 font-bold text-slate-800">
            <select class="sel-cal-month bg-transparent font-bold cursor-pointer outline-none hover:text-[var(--color-primary)] text-xs">
              \${monthOptions}
            </select>
            <select class="sel-cal-year bg-transparent font-bold cursor-pointer outline-none hover:text-[var(--color-primary)] text-xs">
              \${yearOptions}
            </select>
          </div>
          <button type="button" class="btn-cal-next p-1 rounded-[6px] hover:bg-slate-100 text-slate-600 transition" aria-label="Bulan berikutnya">
            <i class="bi bi-chevron-right text-xs"></i>
          </button>
        </div>
        <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-1">
          <span>Min</span><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span>
        </div>
        <div class="grid grid-cols-7 gap-1 text-center">
          \${daysHtml}
        </div>
      \`;

      popover.querySelector('.btn-cal-prev')?.addEventListener('click', (e) => {
        e.stopPropagation();
        viewMonth--;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear--;
        }
        renderCalendarBody();
      });

      popover.querySelector('.btn-cal-next')?.addEventListener('click', (e) => {
        e.stopPropagation();
        viewMonth++;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear++;
        }
        renderCalendarBody();
      });

      popover.querySelector('.sel-cal-month')?.addEventListener('change', (e) => {
        e.stopPropagation();
        viewMonth = parseInt(e.target.value, 10);
        renderCalendarBody();
      });

      popover.querySelector('.sel-cal-year')?.addEventListener('change', (e) => {
        e.stopPropagation();
        viewYear = parseInt(e.target.value, 10);
        renderCalendarBody();
      });

      popover.querySelectorAll('.btn-cal-day').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const chosenDate = btn.getAttribute('data-date');
          if (chosenDate) {
            inputEl.value = chosenDate;
            if (onSelect) onSelect(chosenDate);
            inputEl.dispatchEvent(new Event('input', { bubbles: true }));
            inputEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          closeActiveCalendarPopover();
        });
      });
    }

    renderCalendarBody();
    document.body.appendChild(popover);

    const rect = triggerBtn.getBoundingClientRect();
    const popoverWidth = 288;
    let left = rect.left;
    if (left + popoverWidth > window.innerWidth - 12) {
      left = window.innerWidth - popoverWidth - 12;
    }
    if (left < 12) left = 12;

    let top = rect.bottom + 6;
    const popoverHeight = 310;
    if (top + popoverHeight > window.innerHeight - 12 && rect.top > popoverHeight) {
      top = rect.top - popoverHeight - 6;
    }

    popover.style.left = \`\${left}px\`;
    popover.style.top = \`\${top}px\`;

    const outsideListener = (e) => {
      if (popover && !popover.contains(e.target) && !triggerBtn.contains(e.target) && !inputEl.contains(e.target)) {
        closeActiveCalendarPopover();
        cleanup();
      }
    };

    const keyListener = (e) => {
      if (e.key === 'Escape') {
        closeActiveCalendarPopover();
        cleanup();
      }
    };

    function cleanup() {
      document.removeEventListener('click', outsideListener, true);
      document.removeEventListener('keydown', keyListener, true);
    }

    setTimeout(() => {
      document.addEventListener('click', outsideListener, true);
      document.addEventListener('keydown', keyListener, true);
    }, 10);
  }`;

if (!code.includes(dateHelpersTarget)) {
  console.error('ERROR: dateHelpersTarget not found');
  process.exit(1);
}
code = code.replace(dateHelpersTarget, dateHelpersReplacement);
console.log('✓ Date helpers & calendar popover added');

// 3. Reset and Init defaults: start_date should be ''
const resetTarget = `      max_order_period: {
        start_date: getTodayDateString(),
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      },`;

const resetReplacement = `      max_order_period: {
        start_date: '',
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      },`;

if (!code.includes(resetTarget)) {
  console.error('ERROR: resetTarget not found');
  process.exit(1);
}
code = code.replace(resetTarget, resetReplacement);
console.log('✓ Reset state start_date set to empty');

const editTarget = `      max_order_period: prod.max_order_period || {
        start_date: getTodayDateString(),
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      },`;

const editReplacement = `      max_order_period: prod.max_order_period || {
        start_date: '',
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      },`;

if (!code.includes(editTarget)) {
  console.error('ERROR: editTarget not found');
  process.exit(1);
}
code = code.replace(editTarget, editReplacement);
console.log('✓ Edit state start_date default set to empty');

const toggleTarget = `          if (!primaryState.max_order_period) {
            primaryState.max_order_period = {
              start_date: getTodayDateString(),
              max_qty: 10,
              days: 7,
              period_type: 'non_recurring',
              end_date: ''
            };
          }`;

const toggleReplacement = `          if (!primaryState.max_order_period) {
            primaryState.max_order_period = {
              start_date: '',
              max_qty: 10,
              days: 7,
              period_type: 'non_recurring',
              end_date: ''
            };
          }`;

if (!code.includes(toggleTarget)) {
  console.error('ERROR: toggleTarget not found');
  process.exit(1);
}
code = code.replace(toggleTarget, toggleReplacement);
console.log('✓ Dropdown accordion selection start_date set to empty');

const modalOpenTarget = `    modalDraftPeriod = primaryState.max_order_period ? JSON.parse(JSON.stringify(primaryState.max_order_period)) : {
      start_date: getTodayDateString(),
      max_qty: 10,
      days: 7,
      period_type: 'non_recurring',
      end_date: ''
    };`;

const modalOpenReplacement = `    modalDraftPeriod = primaryState.max_order_period ? JSON.parse(JSON.stringify(primaryState.max_order_period)) : {
      start_date: '',
      max_qty: 10,
      days: 7,
      period_type: 'non_recurring',
      end_date: ''
    };`;

if (!code.includes(modalOpenTarget)) {
  console.error('ERROR: modalOpenTarget not found');
  process.exit(1);
}
code = code.replace(modalOpenTarget, modalOpenReplacement);
console.log('✓ Modal open draft period start_date default set to empty');

fs.writeFileSync('js/product-form.js', isCRLF ? code.replace(/\n/g, '\r\n') : code, 'utf8');
console.log('Step 1-3 applied successfully to js/product-form.js');

