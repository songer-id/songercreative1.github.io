const fs = require('fs');

const original = fs.readFileSync('js/product-form.js', 'utf8');
const isCRLF = original.includes('\r\n');
let code = original.replace(/\r\n/g, '\n');

// 1. Single product render and events replacement
const singlePeriodOldStart = `    if (primaryState.max_order_type === 'per_period') {
      const period = primaryState.max_order_period || {
        start_date: getTodayDateString(),
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      };
      const startDate = period.start_date || getTodayDateString();`;

const singlePeriodOldEnd = `    if (sDateInp) sDateInp.onchange = updateSinglePeriodCalculation;
    if (maxQtyInp) maxQtyInp.oninput = updateSinglePeriodCalculation;
    if (daysInp) daysInp.oninput = updateSinglePeriodCalculation;
    radPeriodTypes.forEach(rad => {
      rad.onchange = updateSinglePeriodCalculation;
    });
    if (selEndDate) {
      selEndDate.onchange = () => {
        if (!primaryState.max_order_period) primaryState.max_order_period = {};
        primaryState.max_order_period.end_date = selEndDate.value;
      };
    }
  }`;

const startPos = code.indexOf(singlePeriodOldStart);
if (startPos === -1) {
  console.error('ERROR: singlePeriodOldStart not found');
  process.exit(1);
}
const endPos = code.indexOf(singlePeriodOldEnd, startPos);
if (endPos === -1) {
  console.error('ERROR: singlePeriodOldEnd not found');
  process.exit(1);
}
const fullSingleOld = code.slice(startPos, endPos + singlePeriodOldEnd.length);

const fullSingleNew = `    if (primaryState.max_order_type === 'per_period') {
      const period = primaryState.max_order_period || {
        start_date: '',
        max_qty: 10,
        days: 7,
        period_type: 'non_recurring',
        end_date: ''
      };
      const startDate = period.start_date || '';
      const maxQty = period.max_qty || 10;
      const days = parseInt(period.days, 10) || 7;
      const periodType = period.period_type || 'non_recurring';

      const singleCycleEnd = startDate ? addDaysToDate(startDate, Math.max(1, days) - 1) : '';

      const recurringOptions = startDate ? [2, 3, 4, 5, 6, 8, 12].map(cycle => {
        const cycleEnd = addDaysToDate(startDate, (cycle * Math.max(1, days)) - 1);
        return {
          cycle,
          date: cycleEnd,
          label: \`\${formatDateDisplay(cycleEnd)} (\${cycle} kali siklus / \${cycle * days} hari)\`
        };
      }) : [];

      return \`
        <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4">
          <!-- Tanggal Mulai -->
          <div>
            <label for="input-period-start-date" class="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Mulai <span class="text-red-500">*</span>:
            </label>
            <div class="relative w-full sm:w-64">
              <input
                type="text"
                id="input-period-start-date"
                placeholder="YYYY-MM-DD"
                value="\${startDate}"
                maxlength="10"
                class="w-full pl-3 pr-10 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 placeholder-slate-400"
              />
              <button
                type="button"
                id="btn-calendar-period-start-date"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-primary)] focus:outline-none p-1 transition cursor-pointer"
                title="Pilih tanggal dari kalender"
              >
                <i class="bi bi-calendar-event text-sm"></i>
              </button>
            </div>
            <span class="text-[10px] text-slate-400 mt-0.5 block">Format: YYYY-MM-DD. Tanggal di masa lalu otomatis dinonaktifkan.</span>
          </div>

          <!-- Input teks/angka Maks. Jumlah Pembelian [jumlah] produk untuk [jumlah] Hari -->
          <div class="flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-800">
            <span>Maks. Jumlah Pembelian</span>
            <input
              type="number"
              id="input-period-max-qty"
              min="1"
              value="\${maxQty}"
              class="w-24 px-2.5 py-1.5 rounded-[6px] border border-slate-300 text-xs font-bold text-center focus:border-[var(--color-primary)] outline-none bg-white text-slate-800"
            />
            <span>produk untuk</span>
            <input
              type="number"
              id="input-period-days"
              min="1"
              value="\${days}"
              class="w-20 px-2.5 py-1.5 rounded-[6px] border border-slate-300 text-xs font-bold text-center focus:border-[var(--color-primary)] outline-none bg-white text-slate-800"
            />
            <span>Hari</span>
          </div>

          <!-- Pilihan Tipe Periode (Radio Button) -->
          <div class="space-y-3 pt-2 border-t border-slate-200/80">
            <label class="block text-xs font-bold text-slate-800">Pilihan Tipe Periode <span class="text-red-500">*</span>:</label>

            <div class="space-y-3">
              <!-- Tidak Berulang -->
              <div id="wrapper-single-period-non-recurring" class="p-3 rounded-xl border \${periodType === 'non_recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-2">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input type="radio" name="period_type_radio" value="non_recurring" \${periodType === 'non_recurring' ? 'checked' : ''} class="w-4 h-4 text-[var(--color-primary)] cursor-pointer" />
                  <span class="text-xs font-bold text-slate-800">Tidak Berulang</span>
                </label>

                <!-- Dynamic note text -->
                <div id="single-period-note-text" class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed font-normal">
                  \${startDate ? \`
                    <span class="font-bold text-emerald-800">Catatan:</span> Batas pembelian akan berlaku mulai <span class="font-bold text-slate-900">\${formatDateDisplay(startDate)} 00:00</span> dan setiap Pembeli hanya dapat membeli maks. <span class="font-bold text-slate-900">\${maxQty} produk</span> ini setiap <span class="font-bold text-slate-900">\${days} hari</span>. Pengaturan ini akan berulang 1 kali dan maks. batas pembelian akan berakhir pada <span class="font-bold text-slate-900">\${formatDateDisplay(singleCycleEnd)} 23:59</span>.
                  \` : \`
                    <span class="font-bold text-slate-600">Catatan:</span> Masukkan Tanggal Mulai untuk melihat ringkasan jadwal batas pembelian.
                  \`}
                </div>
              </div>

              <!-- Berulang -->
              <div id="wrapper-single-period-recurring" class="p-3 rounded-xl border \${periodType === 'recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-3">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input type="radio" name="period_type_radio" value="recurring" \${periodType === 'recurring' ? 'checked' : ''} class="w-4 h-4 text-[var(--color-primary)] cursor-pointer" />
                  <span class="text-xs font-bold text-slate-800">Berulang</span>
                </label>

                <div id="recurring-end-date-wrapper" class="\${periodType === 'recurring' ? 'block' : 'hidden'} pl-6 space-y-2">
                  <label for="input-period-end-date" class="block text-[11px] font-bold text-slate-700">Tanggal Berakhir <span class="text-red-500">*</span>:</label>
                  <div class="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div class="relative w-full sm:w-56">
                      <input
                        type="text"
                        id="input-period-end-date"
                        placeholder="YYYY-MM-DD"
                        value="\${period.end_date || ''}"
                        maxlength="10"
                        class="w-full pl-3 pr-10 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 placeholder-slate-400"
                      />
                      <button
                        type="button"
                        id="btn-calendar-period-end-date"
                        class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-primary)] focus:outline-none p-1 transition cursor-pointer"
                        title="Pilih tanggal dari kalender"
                      >
                        <i class="bi bi-calendar-event text-sm"></i>
                      </button>
                    </div>
                    <div class="w-full sm:w-auto">
                      <select id="select-period-end-date" class="w-full sm:w-64 px-3 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-700">
                        <option value="">Pilih cepat siklus...</option>
                        \${recurringOptions.map(opt => \`
                          <option value="\${opt.date}" \${period.end_date === opt.date ? 'selected' : ''}>\${opt.label}</option>
                        \`).join('')}
                      </select>
                    </div>
                  </div>
                  <div id="period-end-date-feedback" class="text-[11px] text-slate-500 font-medium">
                    \${!startDate ? 'Tentukan Tanggal Mulai terlebih dahulu.' : (period.end_date ? (isValidRecurringEndDate(startDate, period.end_date, days) ? \`<span class="text-emerald-700 font-semibold"><i class="bi bi-check-circle"></i> Sesuai: \${getRecurringCycleCount(startDate, period.end_date, days)} kali siklus / \${getRecurringCycleCount(startDate, period.end_date, days) * days} hari</span>\` : \`<span class="text-red-500 font-medium"><i class="bi bi-exclamation-circle"></i> Tanggal berakhir harus tepat kelipatan \${days} hari (minimal 2 siklus) dari tanggal mulai.</span>\`) : \`Pilih tanggal berakhir kelipatan \${days} hari (minimal 2 siklus / \${days * 2} hari).\`)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      \`;
    }

    return '';
  }

  // =====================================================================
  // EVENT BINDING: MAKSIMAL ORDER PRODUK TUNGGAL (DROPDOWN ACCORDION)
  // =====================================================================

  function bindSinglePeriodEvents() {
    const sDateInp = document.getElementById('input-period-start-date');
    const btnCalStart = document.getElementById('btn-calendar-period-start-date');
    const eDateInp = document.getElementById('input-period-end-date');
    const btnCalEnd = document.getElementById('btn-calendar-period-end-date');
    const maxQtyInp = document.getElementById('input-period-max-qty');
    const daysInp = document.getElementById('input-period-days');
    const radPeriodTypes = document.querySelectorAll('input[name="period_type_radio"]');
    const selEndDate = document.getElementById('select-period-end-date');
    const feedbackEl = document.getElementById('period-end-date-feedback');

    const updateSinglePeriodCalculation = () => {
      const sDate = sDateInp ? sDateInp.value.trim() : '';
      const maxQty = maxQtyInp ? (parseInt(maxQtyInp.value, 10) || 10) : 10;
      const days = daysInp ? (parseInt(daysInp.value, 10) || 7) : 7;
      const checkedRad = document.querySelector('input[name="period_type_radio"]:checked');
      const periodType = checkedRad ? checkedRad.value : 'non_recurring';
      const curEndDate = eDateInp ? eDateInp.value.trim() : (selEndDate ? selEndDate.value : '');

      if (!primaryState.max_order_period) primaryState.max_order_period = {};
      primaryState.max_order_period.start_date = sDate;
      primaryState.max_order_period.max_qty = maxQty;
      primaryState.max_order_period.days = days;
      primaryState.max_order_period.period_type = periodType;
      primaryState.max_order_period.end_date = curEndDate;
      primaryState.max_order = maxQty;
      primaryState.max_order_qty = maxQty;

      const singleCycleEnd = sDate ? addDaysToDate(sDate, Math.max(1, days) - 1) : '';
      const noteEl = document.getElementById('single-period-note-text');
      if (noteEl) {
        if (sDate) {
          noteEl.innerHTML = \`<span class="font-bold text-emerald-800">Catatan:</span> Batas pembelian akan berlaku mulai <span class="font-bold text-slate-900">\${formatDateDisplay(sDate)} 00:00</span> dan setiap Pembeli hanya dapat membeli maks. <span class="font-bold text-slate-900">\${maxQty} produk</span> ini setiap <span class="font-bold text-slate-900">\${days} hari</span>. Pengaturan ini akan berulang 1 kali dan maks. batas pembelian akan berakhir pada <span class="font-bold text-slate-900">\${formatDateDisplay(singleCycleEnd)} 23:59</span>.\`;
        } else {
          noteEl.innerHTML = \`<span class="font-bold text-slate-600">Catatan:</span> Masukkan Tanggal Mulai untuk melihat ringkasan jadwal batas pembelian.\`;
        }
      }

      if (selEndDate) {
        const recurringOptions = sDate ? [2, 3, 4, 5, 6, 8, 12].map(cycle => {
          const cycleEnd = addDaysToDate(sDate, (cycle * Math.max(1, days)) - 1);
          return {
            cycle,
            date: cycleEnd,
            label: \`\${formatDateDisplay(cycleEnd)} (\${cycle} kali siklus / \${cycle * days} hari)\`
          };
        }) : [];

        selEndDate.innerHTML = \`<option value="">Pilih cepat siklus...</option>\` + recurringOptions.map(opt => \`
          <option value="\${opt.date}" \${curEndDate === opt.date ? 'selected' : ''}>\${opt.label}</option>
        \`).join('');

        if (curEndDate && recurringOptions.some(opt => opt.date === curEndDate)) {
          selEndDate.value = curEndDate;
        } else if (!curEndDate) {
          selEndDate.value = '';
        }
      }

      if (feedbackEl) {
        if (!sDate) {
          feedbackEl.innerHTML = 'Tentukan Tanggal Mulai terlebih dahulu.';
        } else if (curEndDate) {
          if (isValidRecurringEndDate(sDate, curEndDate, days)) {
            const cycles = getRecurringCycleCount(sDate, curEndDate, days);
            feedbackEl.innerHTML = \`<span class="text-emerald-700 font-semibold"><i class="bi bi-check-circle"></i> Sesuai: \${cycles} kali siklus / \${cycles * days} hari</span>\`;
          } else {
            feedbackEl.innerHTML = \`<span class="text-red-500 font-medium"><i class="bi bi-exclamation-circle"></i> Tanggal berakhir harus tepat kelipatan \${days} hari (minimal 2 siklus) dari tanggal mulai.</span>\`;
          }
        } else {
          feedbackEl.innerHTML = \`Pilih tanggal berakhir kelipatan \${days} hari (minimal 2 siklus / \${days * 2} hari).\`;
        }
      }

      const recWrap = document.getElementById('recurring-end-date-wrapper');
      const wrapNon = document.getElementById('wrapper-single-period-non-recurring');
      const wrapRec = document.getElementById('wrapper-single-period-recurring');
      if (recWrap) {
        if (periodType === 'recurring') {
          recWrap.classList.remove('hidden');
          recWrap.classList.add('block');
        } else {
          recWrap.classList.remove('block');
          recWrap.classList.add('hidden');
        }
      }
      if (wrapNon) {
        wrapNon.className = \`p-3 rounded-xl border \${periodType === 'non_recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-2\`;
      }
      if (wrapRec) {
        wrapRec.className = \`p-3 rounded-xl border \${periodType === 'recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-3\`;
      }
    };

    if (btnCalStart && sDateInp) {
      btnCalStart.onclick = (e) => {
        e.stopPropagation();
        openCalendarPopover(btnCalStart, sDateInp, {
          minDate: getTodayDateString(),
          onSelect: () => updateSinglePeriodCalculation()
        });
      };
    }

    if (sDateInp) {
      sDateInp.oninput = updateSinglePeriodCalculation;
      sDateInp.onchange = updateSinglePeriodCalculation;
    }

    if (btnCalEnd && eDateInp) {
      btnCalEnd.onclick = (e) => {
        e.stopPropagation();
        const sDate = sDateInp ? sDateInp.value.trim() : '';
        const days = daysInp ? (parseInt(daysInp.value, 10) || 7) : 7;
        const minEndDate = sDate ? addDaysToDate(sDate, (2 * days) - 1) : getTodayDateString();
        openCalendarPopover(btnCalEnd, eDateInp, {
          minDate: minEndDate,
          onSelect: () => updateSinglePeriodCalculation()
        });
      };
    }

    if (eDateInp) {
      eDateInp.oninput = updateSinglePeriodCalculation;
      eDateInp.onchange = updateSinglePeriodCalculation;
    }

    if (selEndDate) {
      selEndDate.onchange = () => {
        if (eDateInp) {
          eDateInp.value = selEndDate.value;
        }
        updateSinglePeriodCalculation();
      };
    }

    if (maxQtyInp) maxQtyInp.oninput = updateSinglePeriodCalculation;
    if (daysInp) daysInp.oninput = updateSinglePeriodCalculation;
    radPeriodTypes.forEach(rad => {
      rad.onchange = updateSinglePeriodCalculation;
    });
  }`;

code = code.replace(fullSingleOld, fullSingleNew);
console.log('✓ Single period render and events updated');

// 2. Modal variant render and events replacement
const modalPeriodOldStart = `  function renderModalPeriodContent() {
    const period = modalDraftPeriod || {
      start_date: getTodayDateString(),
      max_qty: 10,
      days: 7,
      period_type: 'non_recurring',
      end_date: ''
    };
    const startDate = period.start_date || getTodayDateString();`;

const modalPeriodOldEnd = `    if (selEndDate) {
      selEndDate.onchange = () => {
        if (modalDraftPeriod) modalDraftPeriod.end_date = selEndDate.value;
      };
    }
  }`;

const mStartPos = code.indexOf(modalPeriodOldStart);
if (mStartPos === -1) {
  console.error('ERROR: modalPeriodOldStart not found');
  process.exit(1);
}
const mEndPos = code.indexOf(modalPeriodOldEnd, mStartPos);
if (mEndPos === -1) {
  console.error('ERROR: modalPeriodOldEnd not found');
  process.exit(1);
}
const fullModalOld = code.slice(mStartPos, mEndPos + modalPeriodOldEnd.length);

const fullModalNew = `  function renderModalPeriodContent() {
    const period = modalDraftPeriod || {
      start_date: '',
      max_qty: 10,
      days: 7,
      period_type: 'non_recurring',
      end_date: ''
    };
    const startDate = period.start_date || '';
    const maxQty = period.max_qty || 10;
    const days = parseInt(period.days, 10) || 7;
    const periodType = period.period_type || 'non_recurring';

    const singleCycleEnd = startDate ? addDaysToDate(startDate, Math.max(1, days) - 1) : '';

    const recurringOptions = startDate ? [2, 3, 4, 5, 6, 8, 12].map(cycle => {
      const cycleEnd = addDaysToDate(startDate, (cycle * Math.max(1, days)) - 1);
      return {
        cycle,
        date: cycleEnd,
        label: \`\${formatDateDisplay(cycleEnd)} (\${cycle} kali siklus / \${cycle * days} hari)\`
      };
    }) : [];

    return \`
      <div class="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <div class="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-[11px] text-blue-700 font-medium flex items-center gap-1.5">
          <i class="bi bi-info-circle-fill text-blue-500 text-xs"></i>
          <span>Aturan Per Periode berlaku pada tingkat produk untuk seluruh varian.</span>
        </div>

        <!-- Tanggal Mulai -->
        <div>
          <label for="modal-input-period-start-date" class="block text-xs font-semibold text-slate-700 mb-1">
            Tanggal Mulai <span class="text-red-500">*</span>:
          </label>
          <div class="relative w-full sm:w-64">
            <input
              type="text"
              id="modal-input-period-start-date"
              placeholder="YYYY-MM-DD"
              value="\${startDate}"
              maxlength="10"
              class="w-full pl-3 pr-10 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 placeholder-slate-400"
            />
            <button
              type="button"
              id="btn-calendar-modal-period-start-date"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-primary)] focus:outline-none p-1 transition cursor-pointer"
              title="Pilih tanggal dari kalender"
            >
              <i class="bi bi-calendar-event text-sm"></i>
            </button>
          </div>
          <span class="text-[10px] text-slate-400 mt-0.5 block">Format: YYYY-MM-DD. Tanggal di masa lalu otomatis dinonaktifkan.</span>
        </div>

        <!-- Input teks/angka Maks. Jumlah Pembelian [jumlah] produk untuk [jumlah] Hari -->
        <div class="flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-800">
          <span>Maks. Jumlah Pembelian</span>
          <input
            type="number"
            id="modal-input-period-max-qty"
            min="1"
            value="\${maxQty}"
            class="w-24 px-2.5 py-1.5 rounded-[6px] border border-slate-300 text-xs font-bold text-center focus:border-[var(--color-primary)] outline-none bg-white text-slate-800"
          />
          <span>produk untuk</span>
          <input
            type="number"
            id="modal-input-period-days"
            min="1"
            value="\${days}"
            class="w-20 px-2.5 py-1.5 rounded-[6px] border border-slate-300 text-xs font-bold text-center focus:border-[var(--color-primary)] outline-none bg-white text-slate-800"
          />
          <span>Hari</span>
        </div>

        <!-- Pilihan Tipe Periode (Radio Button) -->
        <div class="space-y-3 pt-2 border-t border-slate-200/80">
          <label class="block text-xs font-bold text-slate-800">Pilihan Tipe Periode <span class="text-red-500">*</span>:</label>

          <div class="space-y-3">
            <!-- Tidak Berulang -->
            <div id="wrapper-period-non-recurring" class="p-3 rounded-xl border \${periodType === 'non_recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-2">
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input type="radio" name="modal_period_type_radio" value="non_recurring" \${periodType === 'non_recurring' ? 'checked' : ''} class="w-4 h-4 text-[var(--color-primary)] cursor-pointer" />
                <span class="text-xs font-bold text-slate-800">Tidak Berulang</span>
              </label>

              <!-- Dynamic note text -->
              <div id="modal-period-note-text" class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed font-normal">
                \${startDate ? \`
                  <span class="font-bold text-emerald-800">Catatan:</span> Batas pembelian akan berlaku mulai <span class="font-bold text-slate-900">\${formatDateDisplay(startDate)} 00:00</span> dan setiap Pembeli hanya dapat membeli maks. <span class="font-bold text-slate-900">\${maxQty} produk</span> ini setiap <span class="font-bold text-slate-900">\${days} hari</span>. Pengaturan ini akan berulang 1 kali dan maks. batas pembelian akan berakhir pada <span class="font-bold text-slate-900">\${formatDateDisplay(singleCycleEnd)} 23:59</span>.
                \` : \`
                  <span class="font-bold text-slate-600">Catatan:</span> Masukkan Tanggal Mulai untuk melihat ringkasan jadwal batas pembelian.
                \`}
              </div>
            </div>

            <!-- Berulang -->
            <div id="wrapper-period-recurring" class="p-3 rounded-xl border \${periodType === 'recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-3">
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input type="radio" name="modal_period_type_radio" value="recurring" \${periodType === 'recurring' ? 'checked' : ''} class="w-4 h-4 text-[var(--color-primary)] cursor-pointer" />
                <span class="text-xs font-bold text-slate-800">Berulang</span>
              </label>

              <div id="modal-recurring-end-date-wrapper" class="\${periodType === 'recurring' ? 'block' : 'hidden'} pl-6 space-y-2">
                <label for="modal-input-period-end-date" class="block text-[11px] font-bold text-slate-700">Tanggal Berakhir <span class="text-red-500">*</span>:</label>
                <div class="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div class="relative w-full sm:w-56">
                    <input
                      type="text"
                      id="modal-input-period-end-date"
                      placeholder="YYYY-MM-DD"
                      value="\${period.end_date || ''}"
                      maxlength="10"
                      class="w-full pl-3 pr-10 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-800 placeholder-slate-400"
                    />
                    <button
                      type="button"
                      id="btn-calendar-modal-period-end-date"
                      class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-primary)] focus:outline-none p-1 transition cursor-pointer"
                      title="Pilih tanggal dari kalender"
                    >
                      <i class="bi bi-calendar-event text-sm"></i>
                    </button>
                  </div>
                  <div class="w-full sm:w-auto">
                    <select id="modal-select-period-end-date" class="w-full sm:w-64 px-3 py-2 rounded-[6px] border border-slate-300 text-xs font-semibold focus:border-[var(--color-primary)] outline-none bg-white text-slate-700">
                      <option value="">Pilih cepat siklus...</option>
                      \${recurringOptions.map(opt => \`
                        <option value="\${opt.date}" \${period.end_date === opt.date ? 'selected' : ''}>\${opt.label}</option>
                      \`).join('')}
                    </select>
                  </div>
                </div>
                <div id="modal-period-end-date-feedback" class="text-[11px] text-slate-500 font-medium">
                  \${!startDate ? 'Tentukan Tanggal Mulai terlebih dahulu.' : (period.end_date ? (isValidRecurringEndDate(startDate, period.end_date, days) ? \`<span class="text-emerald-700 font-semibold"><i class="bi bi-check-circle"></i> Sesuai: \${getRecurringCycleCount(startDate, period.end_date, days)} kali siklus / \${getRecurringCycleCount(startDate, period.end_date, days) * days} hari</span>\` : \`<span class="text-red-500 font-medium"><i class="bi bi-exclamation-circle"></i> Tanggal berakhir harus tepat kelipatan \${days} hari (minimal 2 siklus) dari tanggal mulai.</span>\`) : \`Pilih tanggal berakhir kelipatan \${days} hari (minimal 2 siklus / \${days * 2} hari).\`)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    \`;
  }

  function bindModalPeriodEvents() {
    const sDateInp = document.getElementById('modal-input-period-start-date');
    const btnCalStart = document.getElementById('btn-calendar-modal-period-start-date');
    const eDateInp = document.getElementById('modal-input-period-end-date');
    const btnCalEnd = document.getElementById('btn-calendar-modal-period-end-date');
    const maxQtyInp = document.getElementById('modal-input-period-max-qty');
    const daysInp = document.getElementById('modal-input-period-days');
    const radPeriodTypes = document.querySelectorAll('input[name="modal_period_type_radio"]');
    const selEndDate = document.getElementById('modal-select-period-end-date');
    const feedbackEl = document.getElementById('modal-period-end-date-feedback');

    const updatePeriodCalculation = () => {
      const sDate = sDateInp ? sDateInp.value.trim() : '';
      const maxQty = maxQtyInp ? (parseInt(maxQtyInp.value, 10) || 10) : 10;
      const days = daysInp ? (parseInt(daysInp.value, 10) || 7) : 7;
      const checkedRad = document.querySelector('input[name="modal_period_type_radio"]:checked');
      const periodType = checkedRad ? checkedRad.value : 'non_recurring';
      const curEndDate = eDateInp ? eDateInp.value.trim() : (selEndDate ? selEndDate.value : '');

      if (!modalDraftPeriod) modalDraftPeriod = {};
      modalDraftPeriod.start_date = sDate;
      modalDraftPeriod.max_qty = maxQty;
      modalDraftPeriod.days = days;
      modalDraftPeriod.period_type = periodType;
      modalDraftPeriod.end_date = curEndDate;

      const singleCycleEnd = sDate ? addDaysToDate(sDate, Math.max(1, days) - 1) : '';
      const noteEl = document.getElementById('modal-period-note-text');
      if (noteEl) {
        if (sDate) {
          noteEl.innerHTML = \`<span class="font-bold text-emerald-800">Catatan:</span> Batas pembelian akan berlaku mulai <span class="font-bold text-slate-900">\${formatDateDisplay(sDate)} 00:00</span> dan setiap Pembeli hanya dapat membeli maks. <span class="font-bold text-slate-900">\${maxQty} produk</span> ini setiap <span class="font-bold text-slate-900">\${days} hari</span>. Pengaturan ini akan berulang 1 kali dan maks. batas pembelian akan berakhir pada <span class="font-bold text-slate-900">\${formatDateDisplay(singleCycleEnd)} 23:59</span>.\`;
        } else {
          noteEl.innerHTML = \`<span class="font-bold text-slate-600">Catatan:</span> Masukkan Tanggal Mulai untuk melihat ringkasan jadwal batas pembelian.\`;
        }
      }

      if (selEndDate) {
        const recurringOptions = sDate ? [2, 3, 4, 5, 6, 8, 12].map(cycle => {
          const cycleEnd = addDaysToDate(sDate, (cycle * Math.max(1, days)) - 1);
          return {
            cycle,
            date: cycleEnd,
            label: \`\${formatDateDisplay(cycleEnd)} (\${cycle} kali siklus / \${cycle * days} hari)\`
          };
        }) : [];

        selEndDate.innerHTML = \`<option value="">Pilih cepat siklus...</option>\` + recurringOptions.map(opt => \`
          <option value="\${opt.date}" \${curEndDate === opt.date ? 'selected' : ''}>\${opt.label}</option>
        \`).join('');

        if (curEndDate && recurringOptions.some(opt => opt.date === curEndDate)) {
          selEndDate.value = curEndDate;
        } else if (!curEndDate) {
          selEndDate.value = '';
        }
      }

      if (feedbackEl) {
        if (!sDate) {
          feedbackEl.innerHTML = 'Tentukan Tanggal Mulai terlebih dahulu.';
        } else if (curEndDate) {
          if (isValidRecurringEndDate(sDate, curEndDate, days)) {
            const cycles = getRecurringCycleCount(sDate, curEndDate, days);
            feedbackEl.innerHTML = \`<span class="text-emerald-700 font-semibold"><i class="bi bi-check-circle"></i> Sesuai: \${cycles} kali siklus / \${cycles * days} hari</span>\`;
          } else {
            feedbackEl.innerHTML = \`<span class="text-red-500 font-medium"><i class="bi bi-exclamation-circle"></i> Tanggal berakhir harus tepat kelipatan \${days} hari (minimal 2 siklus) dari tanggal mulai.</span>\`;
          }
        } else {
          feedbackEl.innerHTML = \`Pilih tanggal berakhir kelipatan \${days} hari (minimal 2 siklus / \${days * 2} hari).\`;
        }
      }

      const recWrap = document.getElementById('modal-recurring-end-date-wrapper');
      const wrapNon = document.getElementById('wrapper-period-non-recurring');
      const wrapRec = document.getElementById('wrapper-period-recurring');
      if (recWrap) {
        if (periodType === 'recurring') {
          recWrap.classList.remove('hidden');
          recWrap.classList.add('block');
        } else {
          recWrap.classList.remove('block');
          recWrap.classList.add('hidden');
        }
      }
      if (wrapNon) {
        wrapNon.className = \`p-3 rounded-xl border \${periodType === 'non_recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-2\`;
      }
      if (wrapRec) {
        wrapRec.className = \`p-3 rounded-xl border \${periodType === 'recurring' ? 'border-[var(--color-primary)] bg-white' : 'border-slate-200 bg-white'} space-y-3\`;
      }
    };

    if (btnCalStart && sDateInp) {
      btnCalStart.onclick = (e) => {
        e.stopPropagation();
        openCalendarPopover(btnCalStart, sDateInp, {
          minDate: getTodayDateString(),
          onSelect: () => updatePeriodCalculation()
        });
      };
    }

    if (sDateInp) {
      sDateInp.oninput = updatePeriodCalculation;
      sDateInp.onchange = updatePeriodCalculation;
    }

    if (btnCalEnd && eDateInp) {
      btnCalEnd.onclick = (e) => {
        e.stopPropagation();
        const sDate = sDateInp ? sDateInp.value.trim() : '';
        const days = daysInp ? (parseInt(daysInp.value, 10) || 7) : 7;
        const minEndDate = sDate ? addDaysToDate(sDate, (2 * days) - 1) : getTodayDateString();
        openCalendarPopover(btnCalEnd, eDateInp, {
          minDate: minEndDate,
          onSelect: () => updatePeriodCalculation()
        });
      };
    }

    if (eDateInp) {
      eDateInp.oninput = updatePeriodCalculation;
      eDateInp.onchange = updatePeriodCalculation;
    }

    if (selEndDate) {
      selEndDate.onchange = () => {
        if (eDateInp) {
          eDateInp.value = selEndDate.value;
        }
        updatePeriodCalculation();
      };
    }

    if (maxQtyInp) {
      maxQtyInp.oninput = updatePeriodCalculation;
      maxQtyInp.onchange = updatePeriodCalculation;
    }
    if (daysInp) {
      daysInp.oninput = updatePeriodCalculation;
      daysInp.onchange = updatePeriodCalculation;
    }
    radPeriodTypes.forEach(rad => {
      rad.onchange = updatePeriodCalculation;
    });
  }`;

code = code.replace(fullModalOld, fullModalNew);
console.log('✓ Modal period render and events updated');

// 3. Modal Save Handler validation
const modalSaveOld = `    } else if (modalDraftMode === 'per_period') {
      const sDate = document.getElementById('modal-input-period-start-date')?.value;
      const maxQty = parseInt(document.getElementById('modal-input-period-max-qty')?.value, 10);
      const days = parseInt(document.getElementById('modal-input-period-days')?.value, 10);
      const radPeriod = document.querySelector('input[name="modal_period_type_radio"]:checked');
      const pType = radPeriod ? radPeriod.value : 'non_recurring';
      const endDate = document.getElementById('modal-select-period-end-date')?.value || '';

      if (!sDate) {
        showModalMaxOrderError('Tanggal mulai wajib diisi.');
        return;
      }
      if (isNaN(maxQty) || maxQty < 1) {
        showModalMaxOrderError('Maks. jumlah pembelian minimal 1 produk.');
        return;
      }
      if (isNaN(days) || days < 1) {
        showModalMaxOrderError('Durasi periode minimal 1 hari.');
        return;
      }`;

const modalSaveNew = `    } else if (modalDraftMode === 'per_period') {
      const sDate = document.getElementById('modal-input-period-start-date')?.value?.trim();
      const maxQty = parseInt(document.getElementById('modal-input-period-max-qty')?.value, 10);
      const days = parseInt(document.getElementById('modal-input-period-days')?.value, 10);
      const radPeriod = document.querySelector('input[name="modal_period_type_radio"]:checked');
      const pType = radPeriod ? radPeriod.value : 'non_recurring';
      const endDate = document.getElementById('modal-input-period-end-date')?.value?.trim() || document.getElementById('modal-select-period-end-date')?.value || '';

      if (!sDate) {
        showModalMaxOrderError('Tanggal mulai periode maksimal pembelian wajib diisi.');
        return;
      }
      if (isNaN(maxQty) || maxQty < 1) {
        showModalMaxOrderError('Maks. jumlah pembelian minimal 1 produk.');
        return;
      }
      if (isNaN(days) || days < 1) {
        showModalMaxOrderError('Durasi periode minimal 1 hari.');
        return;
      }
      if (pType === 'recurring') {
        if (!endDate) {
          showModalMaxOrderError('Tanggal berakhir periode berulang wajib diisi.');
          return;
        }
        if (!isValidRecurringEndDate(sDate, endDate, days)) {
          showModalMaxOrderError(\`Tanggal berakhir harus tepat kelipatan dari durasi periode (\${days} hari, minimal 2 siklus) dari tanggal mulai.\`);
          return;
        }
      }`;

if (!code.includes(modalSaveOld)) {
  console.error('ERROR: modalSaveOld not found');
  process.exit(1);
}
code = code.replace(modalSaveOld, modalSaveNew);
console.log('✓ Modal save handler validation updated');

// 4. Save Product Validation
const saveProdOld = `    if (primaryState.max_order_type === 'per_period' && !primaryState.has_variants) {
      const period = primaryState.max_order_period || {};
      if (!period.start_date) {
        addError('Tanggal mulai periode maksimal pembelian wajib diisi.', document.getElementById('input-period-start-date') || document.getElementById('input-normal-max-order'));
      }
      if (!period.max_qty || period.max_qty < 1) {
        addError('Maks. jumlah pembelian per periode wajib minimal 1 produk.', document.getElementById('input-period-max-qty') || document.getElementById('input-normal-max-order'));
      }
      if (!period.days || period.days < 1) {
        addError('Durasi periode wajib minimal 1 hari.', document.getElementById('input-period-days') || document.getElementById('input-normal-max-order'));
      }
      if (period.period_type === 'recurring' && !period.end_date) {
        addError('Tanggal berakhir periode berulang wajib dipilih.', document.getElementById('select-period-end-date') || document.getElementById('input-normal-max-order'));
      }
    }`;

const saveProdNew = `    if (primaryState.max_order_type === 'per_period' && !primaryState.has_variants) {
      const period = primaryState.max_order_period || {};
      if (!period.start_date) {
        addError('Tanggal mulai periode maksimal pembelian wajib diisi.', document.getElementById('input-period-start-date') || document.getElementById('input-normal-max-order'));
      }
      if (!period.max_qty || period.max_qty < 1) {
        addError('Maks. jumlah pembelian per periode wajib minimal 1 produk.', document.getElementById('input-period-max-qty') || document.getElementById('input-normal-max-order'));
      }
      if (!period.days || period.days < 1) {
        addError('Durasi periode wajib minimal 1 hari.', document.getElementById('input-period-days') || document.getElementById('input-normal-max-order'));
      }
      if (period.period_type === 'recurring') {
        if (!period.end_date) {
          addError('Tanggal berakhir periode berulang wajib dipilih.', document.getElementById('input-period-end-date') || document.getElementById('select-period-end-date') || document.getElementById('input-normal-max-order'));
        } else if (!isValidRecurringEndDate(period.start_date, period.end_date, period.days)) {
          addError(\`Tanggal berakhir harus tepat kelipatan dari durasi periode (\${period.days} hari, minimal 2 siklus) dari tanggal mulai.\`, document.getElementById('input-period-end-date') || document.getElementById('select-period-end-date') || document.getElementById('input-normal-max-order'));
        }
      }
    }`;

if (!code.includes(saveProdOld)) {
  console.error('ERROR: saveProdOld not found');
  process.exit(1);
}
code = code.replace(saveProdOld, saveProdNew);
console.log('✓ Product save validation updated');

// 5. syncStateFromDOM
const syncDomOld = `        const pStartDate = document.getElementById('input-period-start-date')?.value;
        const pMaxQty = parseInt(document.getElementById('input-period-max-qty')?.value, 10);
        const pDays = parseInt(document.getElementById('input-period-days')?.value, 10);
        const pTypeRad = document.querySelector('input[name="period_type_radio"]:checked');
        const pEndDate = document.getElementById('select-period-end-date')?.value;`;

const syncDomNew = `        const pStartDate = document.getElementById('input-period-start-date')?.value;
        const pMaxQty = parseInt(document.getElementById('input-period-max-qty')?.value, 10);
        const pDays = parseInt(document.getElementById('input-period-days')?.value, 10);
        const pTypeRad = document.querySelector('input[name="period_type_radio"]:checked');
        const pEndDate = document.getElementById('input-period-end-date')?.value || document.getElementById('select-period-end-date')?.value;`;

if (!code.includes(syncDomOld)) {
  console.error('ERROR: syncDomOld not found');
  process.exit(1);
}
code = code.replace(syncDomOld, syncDomNew);
console.log('✓ syncStateFromDOM updated');

fs.writeFileSync('js/product-form.js', isCRLF ? code.replace(/\n/g, '\r\n') : code, 'utf8');
console.log('Step 4-6 applied successfully to js/product-form.js');

