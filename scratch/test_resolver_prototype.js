const { formatDisplayDateDDMMYYYY, parseDisplayDateToISO, addDaysToDate } = (function() {
  function formatDisplayDateDDMMYYYY(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return '';
    const clean = dateStr.trim();
    if (clean.includes('/')) return clean;
    const parts = clean.split('-');
    if (parts.length === 3) {
      return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
    }
    return clean;
  }

  function parseDisplayDateToISO(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return '';
    const clean = dateStr.trim();
    if (clean.includes('-')) {
      const parts = clean.split('-');
      if (parts.length === 3 && parts[0].length === 4) return clean;
    }
    if (clean.includes('/')) {
      const parts = clean.split('/');
      if (parts.length === 3) {
        const d = parts[0].padStart(2, '0');
        const m = parts[1].padStart(2, '0');
        const y = parts[2];
        if (y.length === 4) return `${y}-${m}-${d}`;
      }
    }
    return clean;
  }

  function addDaysToDate(dateStr, daysToAdd) {
    const iso = parseDisplayDateToISO(dateStr);
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length !== 3) return '';
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dt = new Date(y, m, d);
    dt.setDate(dt.getDate() + daysToAdd);
    const ny = dt.getFullYear();
    const nm = String(dt.getMonth() + 1).padStart(2, '0');
    const nd = String(dt.getDate()).padStart(2, '0');
    return `${ny}-${nm}-${nd}`;
  }

  return { formatDisplayDateDDMMYYYY, parseDisplayDateToISO, addDaysToDate };
})();

function resolveProductMaxOrderInfo(prodOrState, selectionsArg = null, opts = {}) {
  const prod = prodOrState || {};
  const selections = selectionsArg || {};

  const validMaterials = (prod.materials || []).filter(m => m && m.name && m.name.trim() !== '');
  const hasVariants = Boolean(prod.has_variants && validMaterials.length > 0);

  // KASUS 1: PRODUK TANPA VARIASI
  if (!hasVariants) {
    const mode = prod.max_order_type || (prod.max_order ? 'per_order' : 'unlimited');
    const isUnlimited = Boolean(prod.is_unlimited_max_order || mode === 'unlimited' || (!prod.max_order && !prod.max_order_qty && mode !== 'per_period'));

    if (isUnlimited) {
      return {
        status: 'unlimited',
        max_qty: null,
        displayText: 'Tidak ada batas maksimal pembelian untuk produk ini.',
        periodInfo: null,
        combinationText: null
      };
    }

    if (mode === 'per_order') {
      const qty = parseInt(prod.max_order_qty !== undefined && prod.max_order_qty !== null ? prod.max_order_qty : prod.max_order, 10);
      if (isNaN(qty) || qty <= 0) {
        return {
          status: 'configuration_invalid',
          max_qty: null,
          displayText: 'Pengaturan maksimal pembelian per pesanan tidak valid.',
          periodInfo: null,
          combinationText: null
        };
      }
      return {
        status: 'per_order_general',
        max_qty: qty,
        displayText: `Maksimal ${qty} pcs per pesanan.`,
        periodInfo: null,
        combinationText: null
      };
    }

    if (mode === 'per_period') {
      const period = prod.max_order_period || {};
      const maxQty = parseInt(period.max_qty || prod.max_order_qty || prod.max_order, 10);
      const days = parseInt(period.days, 10);
      const startDate = period.start_date || '';
      const periodType = period.period_type || 'non_recurring';
      const endDate = period.end_date || '';

      if (!startDate || isNaN(maxQty) || maxQty <= 0 || isNaN(days) || days <= 0) {
        return {
          status: 'configuration_invalid',
          max_qty: null,
          displayText: 'Pengaturan periode maksimal pembelian belum lengkap.',
          periodInfo: null,
          combinationText: null
        };
      }

      const formattedStart = formatDisplayDateDDMMYYYY(startDate);

      if (periodType === 'non_recurring') {
        const singleCycleEnd = addDaysToDate(parseDisplayDateToISO(startDate), Math.max(1, days) - 1);
        const formattedEnd = formatDisplayDateDDMMYYYY(singleCycleEnd);
        return {
          status: 'per_period_non_recurring',
          max_qty: maxQty,
          displayText: `Maksimal ${maxQty} produk dalam periode ${days} hari, mulai ${formattedStart} sampai ${formattedEnd}.`,
          periodInfo: {
            start_date: startDate,
            end_date: singleCycleEnd,
            days,
            period_type: 'non_recurring',
            formatted_start_date: formattedStart,
            formatted_end_date: formattedEnd
          },
          combinationText: null
        };
      } else {
        if (!endDate) {
          return {
            status: 'configuration_invalid',
            max_qty: null,
            displayText: 'Tanggal berakhir periode berulang belum ditentukan.',
            periodInfo: null,
            combinationText: null
          };
        }
        const formattedEnd = formatDisplayDateDDMMYYYY(endDate);
        return {
          status: 'per_period_recurring',
          max_qty: maxQty,
          displayText: `Maksimal ${maxQty} produk setiap ${days} hari, berulang hingga ${formattedEnd}.`,
          periodInfo: {
            start_date: startDate,
            end_date: endDate,
            days,
            period_type: 'recurring',
            formatted_start_date: formattedStart,
            formatted_end_date: formattedEnd
          },
          combinationText: null
        };
      }
    }

    return {
      status: 'unlimited',
      max_qty: null,
      displayText: 'Tidak ada batas maksimal pembelian untuk produk ini.',
      periodInfo: null,
      combinationText: null
    };
  }

  // KASUS 2: PRODUK DENGAN VARIASI
  // 2.A. Mode Per Periode — Global Akumulatif
  if (prod.max_order_type === 'per_period') {
    const period = prod.max_order_period || {};
    const maxQty = parseInt(period.max_qty || prod.max_order_qty || prod.max_order, 10);
    const days = parseInt(period.days, 10);
    const startDate = period.start_date || '';
    const periodType = period.period_type || 'non_recurring';
    const endDate = period.end_date || '';

    if (!startDate || isNaN(maxQty) || maxQty <= 0 || isNaN(days) || days <= 0) {
      return {
        status: 'configuration_invalid',
        max_qty: null,
        displayText: 'Pengaturan periode maksimal pembelian belum lengkap.',
        periodInfo: null,
        combinationText: null
      };
    }

    const formattedStart = formatDisplayDateDDMMYYYY(startDate);

    if (periodType === 'non_recurring') {
      const singleCycleEnd = addDaysToDate(parseDisplayDateToISO(startDate), Math.max(1, days) - 1);
      const formattedEnd = formatDisplayDateDDMMYYYY(singleCycleEnd);
      return {
        status: 'per_period_non_recurring',
        max_qty: maxQty,
        displayText: `Maksimal ${maxQty} produk dalam periode ${days} hari, mulai ${formattedStart} sampai ${formattedEnd}. Batas berlaku untuk seluruh variasi secara akumulatif.`,
        periodInfo: {
          start_date: startDate,
          end_date: singleCycleEnd,
          days,
          period_type: 'non_recurring',
          formatted_start_date: formattedStart,
          formatted_end_date: formattedEnd
        },
        combinationText: null
      };
    } else {
      if (!endDate) {
        return {
          status: 'configuration_invalid',
          max_qty: null,
          displayText: 'Tanggal berakhir periode berulang belum ditentukan.',
          periodInfo: null,
          combinationText: null
        };
      }
      const formattedEnd = formatDisplayDateDDMMYYYY(endDate);
      return {
        status: 'per_period_recurring',
        max_qty: maxQty,
        displayText: `Maksimal ${maxQty} produk setiap ${days} hari, berulang hingga ${formattedEnd}. Batas berlaku untuk seluruh variasi secara akumulatif.`,
        periodInfo: {
          start_date: startDate,
          end_date: endDate,
          days,
          period_type: 'recurring',
          formatted_start_date: formattedStart,
          formatted_end_date: formattedEnd
        },
        combinationText: null
      };
    }
  }

  // 2.B. Mode Per Pesanan atau Tanpa Batas
  const hasSpecificMat = validMaterials.some(m => m.max_order !== null && m.max_order !== undefined && m.max_order !== '' && m.max_order !== 'Tanpa Batas' && m.max_order !== 'Unlimited' && !isNaN(Number(m.max_order)));
  const hasCombinationRules = Array.isArray(prod.combination_rules) && prod.combination_rules.some(r => r && r.max_order !== undefined && r.max_order !== null && r.max_order !== '');
  const isAllMatUnlimited = validMaterials.every(m => Boolean(m.is_unlimited_max_order || m.max_order === null || m.max_order === 'Tanpa Batas' || m.max_order === 'Unlimited'));

  const isModeUmum = (prod.max_order_type === 'per_order' && prod.max_order_qty && parseInt(prod.max_order_qty) > 0 && !hasSpecificMat && !hasCombinationRules);

  if (isModeUmum) {
    const qty = parseInt(prod.max_order_qty, 10);
    return {
      status: 'per_order_general',
      max_qty: qty,
      displayText: `Maksimal ${qty} pcs per pesanan untuk seluruh variasi.`,
      periodInfo: null,
      combinationText: null
    };
  }

  if ((prod.max_order_type === 'unlimited' || prod.is_unlimited_max_order) && !hasSpecificMat && !hasCombinationRules && isAllMatUnlimited) {
    return {
      status: 'unlimited',
      max_qty: null,
      displayText: 'Tidak ada batas maksimal pembelian untuk produk ini.',
      periodInfo: null,
      combinationText: null
    };
  }

  // 2.C. Mode Spesifik per Varian
  const validV2 = (prod.finishings?.main || []).filter(f => f && f.name && f.name.trim() !== '');
  const validV3 = (prod.finishings?.extra_1 || []).filter(f => f && f.name && f.name.trim() !== '');
  const validV4 = (prod.finishings?.extra_2 || []).filter(f => f && f.name && f.name.trim() !== '');

  const hasT2 = Boolean(prod.has_variation_2 && validV2.length > 0);
  const hasT3 = Boolean(hasT2 && prod.has_variation_3 && validV3.length > 0);
  const hasT4 = Boolean(hasT3 && prod.has_variation_4 && validV4.length > 0);

  function getAllowedTiers(matId) {
    const t2Allowed = hasT2 ? validV2 : [];
    const t3Allowed = hasT3 ? validV3 : [];
    const t4Allowed = hasT4 ? validV4 : [];
    return { t2Allowed, t3Allowed, t4Allowed };
  }

  const allCombos = [];
  validMaterials.forEach(m => {
    const { t2Allowed, t3Allowed, t4Allowed } = (typeof opts.getAllowedForMat === 'function') 
      ? opts.getAllowedForMat(m.id) 
      : getAllowedTiers(m.id);

    const v2List = (hasT2 && t2Allowed.length > 0) ? t2Allowed : [null];
    v2List.forEach(v2 => {
      const v3List = (hasT3 && v2 && t3Allowed.length > 0) ? t3Allowed : [null];
      v3List.forEach(v3 => {
        const v4List = (hasT4 && v3 && t4Allowed.length > 0) ? t4Allowed : [null];
        v4List.forEach(v4 => {
          const t1Id = m.id;
          const t2Id = v2 ? (v2.id || v2.tier_id) : null;
          const t3Id = v3 ? (v3.id || v3.tier_id) : null;
          const t4Id = v4 ? (v4.id || v4.tier_id) : null;

          let combMax = Infinity;
          if (hasCombinationRules) {
            const matches = prod.combination_rules.filter(r => {
              const m1 = !r.tier1_id || r.tier1_id === '*' || r.tier1_id === t1Id;
              const m2 = !r.tier2_id || r.tier2_id === '*' || r.tier2_id === t2Id;
              const m3 = !r.tier3_id || r.tier3_id === '*' || r.tier3_id === t3Id;
              const m4 = !r.tier4_id || r.tier4_id === '*' || r.tier4_id === t4Id;
              return m1 && m2 && m3 && m4;
            });
            if (matches.length > 0) {
              matches.sort((a, b) => {
                const specA = (a.tier1_id && a.tier1_id !== '*' ? 1 : 0) + (a.tier2_id && a.tier2_id !== '*' ? 1 : 0) + (a.tier3_id && a.tier3_id !== '*' ? 1 : 0) + (a.tier4_id && a.tier4_id !== '*' ? 1 : 0);
                const specB = (b.tier1_id && b.tier1_id !== '*' ? 1 : 0) + (b.tier2_id && b.tier2_id !== '*' ? 1 : 0) + (b.tier3_id && b.tier3_id !== '*' ? 1 : 0) + (b.tier4_id && b.tier4_id !== '*' ? 1 : 0);
                return specB - specA;
              });
              const best = matches[0];
              if (best.max_order !== undefined && best.max_order !== null) {
                if (best.max_order === 'Tanpa Batas' || best.max_order === 'Unlimited') {
                  combMax = Infinity;
                } else if (parseInt(best.max_order, 10) > 0) {
                  combMax = parseInt(best.max_order, 10);
                }
              }
            } else if (m.max_order !== undefined && m.max_order !== null && !isNaN(Number(m.max_order))) {
              combMax = parseInt(m.max_order, 10);
            }
          } else {
            if (m.is_unlimited_max_order || m.max_order === 'Tanpa Batas' || m.max_order === 'Unlimited' || m.max_order === null) {
              combMax = Infinity;
            } else if (parseInt(m.max_order, 10) > 0) {
              combMax = parseInt(m.max_order, 10);
            }
          }

          const names = [m.name, v2?.name, v3?.name, v4?.name].filter(Boolean);
          allCombos.push({
            t1Id,
            t2Id,
            t3Id,
            t4Id,
            names,
            max_order: combMax
          });
        });
      });
    });
  });

  const selT1 = selections.tier1 || null;
  const selT2 = selections.tier2 || selections.main || null;
  const selT3 = selections.tier3 || selections.extra_1 || null;
  const selT4 = selections.tier4 || selections.extra_2 || null;

  if (!selT1) {
    const uniqueRules = Array.from(new Set(allCombos.map(c => c.max_order)));
    if (uniqueRules.length === 1 && uniqueRules[0] === Infinity) {
      return {
        status: 'unlimited',
        max_qty: null,
        displayText: 'Tidak ada batas maksimal pembelian untuk produk ini.',
        periodInfo: null,
        combinationText: null
      };
    }
    return {
      status: 'selection_required',
      max_qty: null,
      displayText: 'Pilih variasi untuk melihat batas maksimal pembelian.',
      periodInfo: null,
      combinationText: null
    };
  }

  const matchingCombos = allCombos.filter(c => {
    if (selT1 && c.t1Id !== selT1) return false;
    if (selT2 && c.t2Id && c.t2Id !== selT2) return false;
    if (selT3 && c.t3Id && c.t3Id !== selT3) return false;
    if (selT4 && c.t4Id && c.t4Id !== selT4) return false;
    return true;
  });

  if (matchingCombos.length === 0) {
    return {
      status: 'configuration_invalid',
      max_qty: null,
      displayText: 'Kombinasi variasi yang dipilih tidak tersedia.',
      periodInfo: null,
      combinationText: null
    };
  }

  const requiresT2 = matchingCombos.some(c => c.t2Id !== null);
  const requiresT3 = matchingCombos.some(c => c.t3Id !== null);
  const requiresT4 = matchingCombos.some(c => c.t4Id !== null);

  const isComplete = Boolean(
    (!requiresT2 || selT2) &&
    (!requiresT3 || selT3) &&
    (!requiresT4 || selT4)
  );

  if (isComplete) {
    const chosen = matchingCombos[0];
    const comboText = chosen.names.join(' \u2013 ');
    const isMultiTier = chosen.names.length > 1;

    if (chosen.max_order === Infinity) {
      return {
        status: 'per_order_specific',
        max_qty: null,
        displayText: `Tidak ada batas maksimal pembelian untuk variasi ${comboText}.`,
        periodInfo: null,
        combinationText: comboText
      };
    } else {
      return {
        status: 'per_order_specific',
        max_qty: chosen.max_order,
        displayText: `Maksimal ${chosen.max_order} pcs per pesanan untuk ${isMultiTier ? 'kombinasi' : 'variasi'} ${comboText}.`,
        periodInfo: null,
        combinationText: comboText
      };
    }
  } else {
    const remainingRules = Array.from(new Set(matchingCombos.map(c => c.max_order)));
    if (remainingRules.length === 1) {
      const sameRule = remainingRules[0];
      const selectedNames = [];
      const mObj = validMaterials.find(m => m.id === selT1);
      if (mObj) selectedNames.push(mObj.name);
      if (selT2) {
        const v2Obj = validV2.find(v => (v.id || v.tier_id) === selT2);
        if (v2Obj) selectedNames.push(v2Obj.name);
      }
      const partialComboText = selectedNames.join(' \u2013 ');
      const isMulti = selectedNames.length > 1;

      if (sameRule === Infinity) {
        return {
          status: 'per_order_specific',
          max_qty: null,
          displayText: `Tidak ada batas maksimal pembelian untuk variasi ${partialComboText}.`,
          periodInfo: null,
          combinationText: partialComboText
        };
      } else {
        return {
          status: 'per_order_specific',
          max_qty: sameRule,
          displayText: `Maksimal ${sameRule} pcs per pesanan untuk ${isMulti ? 'kombinasi' : 'variasi'} ${partialComboText}.`,
          periodInfo: null,
          combinationText: partialComboText
        };
      }
    }

    return {
      status: 'selection_required',
      max_qty: null,
      displayText: 'Pilih variasi berikutnya untuk mengetahui batas maksimal pembelian.',
      periodInfo: null,
      combinationText: null
    };
  }
}

// RUN TESTS
console.log('=== TEST SUITE: RESOLVER MAKSIMAL PEMBELIAN ===');
let passCount = 0;
let failCount = 0;

function assert(name, actual, expected) {
  if (actual === expected) {
    console.log('PASS:', name);
    passCount++;
  } else {
    console.error('FAIL:', name, '\n  Expected:', expected, '\n  Actual:  ', actual);
    failCount++;
  }
}

// 1. Single product - Unlimited
const pSingleUnlimited = { has_variants: false, max_order_type: 'unlimited', is_unlimited_max_order: true };
assert('1. Single Unlimited', resolveProductMaxOrderInfo(pSingleUnlimited).displayText, 'Tidak ada batas maksimal pembelian untuk produk ini.');

// 2. Single product - Per Pesanan 5 pcs
const pSinglePerOrder = { has_variants: false, max_order_type: 'per_order', max_order_qty: 5 };
assert('2. Single Per Pesanan', resolveProductMaxOrderInfo(pSinglePerOrder).displayText, 'Maksimal 5 pcs per pesanan.');

// 3. Single product - Per Periode Tidak Berulang 10 produk 5 hari
const pSingleNonRec = {
  has_variants: false,
  max_order_type: 'per_period',
  max_order_period: { start_date: '2026-11-14', days: 5, max_qty: 10, period_type: 'non_recurring' }
};
assert('3. Single Per Periode Non-Recurring', resolveProductMaxOrderInfo(pSingleNonRec).displayText, 'Maksimal 10 produk dalam periode 5 hari, mulai 14/11/2026 sampai 18/11/2026.');

// 4. Single product - Per Periode Berulang 10 produk 5 hari ends 2026-12-02
const pSingleRec = {
  has_variants: false,
  max_order_type: 'per_period',
  max_order_period: { start_date: '2026-11-14', days: 5, max_qty: 10, period_type: 'recurring', end_date: '2026-12-02' }
};
assert('4. Single Per Periode Recurring', resolveProductMaxOrderInfo(pSingleRec).displayText, 'Maksimal 10 produk setiap 5 hari, berulang hingga 02/12/2026.');

// 5. Variants - Mode Umum 5 pcs
const pVarUmum = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_order',
  max_order_qty: 5
};
assert('5. Variants Per Pesanan Mode Umum', resolveProductMaxOrderInfo(pVarUmum).displayText, 'Maksimal 5 pcs per pesanan untuk seluruh variasi.');

// 6. Variants - Per Periode Non-Recurring
const pVarPeriodNonRec = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_period',
  max_order_period: { start_date: '2026-11-14', days: 5, max_qty: 10, period_type: 'non_recurring' }
};
assert('6. Variants Per Periode Non-Recurring', resolveProductMaxOrderInfo(pVarPeriodNonRec).displayText, 'Maksimal 10 produk dalam periode 5 hari, mulai 14/11/2026 sampai 18/11/2026. Batas berlaku untuk seluruh variasi secara akumulatif.');

// 7. Variants - Per Periode Recurring
const pVarPeriodRec = {
  has_variants: true,
  materials: [{ id: 'm1', name: 'Merah' }, { id: 'm2', name: 'Hitam' }],
  max_order_type: 'per_period',
  max_order_period: { start_date: '2026-11-14', days: 5, max_qty: 10, period_type: 'recurring', end_date: '2026-12-02' }
};
assert('7. Variants Per Periode Recurring', resolveProductMaxOrderInfo(pVarPeriodRec).displayText, 'Maksimal 10 produk setiap 5 hari, berulang hingga 02/12/2026. Batas berlaku untuk seluruh variasi secara akumulatif.');

// 8. Variants - Specific 2 tiers: Merah & Hitam x S & M
// Merah -> S: 2 pcs
// Merah -> M: 5 pcs
// Hitam -> S: 3 pcs
// Hitam -> M: Tanpa Batas
const pVarSpecific = {
  has_variants: true,
  has_variation_2: true,
  materials: [{ id: 'm_red', name: 'Merah' }, { id: 'm_black', name: 'Hitam' }],
  finishings: {
    main: [{ id: 'f_s', name: 'S' }, { id: 'f_m', name: 'M' }]
  },
  max_order_type: 'per_order',
  combination_rules: [
    { tier1_id: 'm_red', tier2_id: 'f_s', max_order: 2 },
    { tier1_id: 'm_red', tier2_id: 'f_m', max_order: 5 },
    { tier1_id: 'm_black', tier2_id: 'f_s', max_order: 3 },
    { tier1_id: 'm_black', tier2_id: 'f_m', max_order: 'Tanpa Batas' }
  ]
};

// 8.A. Before selection
assert('8.A. Variants Specific - Before Selection', resolveProductMaxOrderInfo(pVarSpecific).displayText, 'Pilih variasi untuk melihat batas maksimal pembelian.');

// 8.B. Partial selection (Merah selected, S/M not selected) -> rules are 2 and 5 (different)
assert('8.B. Variants Specific - Partial Different Rules', resolveProductMaxOrderInfo(pVarSpecific, { tier1: 'm_red' }).displayText, 'Pilih variasi berikutnya untuk mengetahui batas maksimal pembelian.');

// 8.C. Complete selection (Merah -> S) -> 2 pcs
assert('8.C. Variants Specific - Merah -> S', resolveProductMaxOrderInfo(pVarSpecific, { tier1: 'm_red', tier2: 'f_s' }).displayText, 'Maksimal 2 pcs per pesanan untuk kombinasi Merah \u2013 S.');

// 8.D. Switch to Merah -> M -> 5 pcs
assert('8.D. Variants Specific - Merah -> M', resolveProductMaxOrderInfo(pVarSpecific, { tier1: 'm_red', tier2: 'f_m' }).displayText, 'Maksimal 5 pcs per pesanan untuk kombinasi Merah \u2013 M.');

// 8.E. Switch to Hitam -> M -> Tanpa Batas
assert('8.E. Variants Specific - Hitam -> M', resolveProductMaxOrderInfo(pVarSpecific, { tier1: 'm_black', tier2: 'f_m' }).displayText, 'Tidak ada batas maksimal pembelian untuk variasi Hitam \u2013 M.');

// 8.F. Partial selection when all children have same rule
const pVarSameRuleChild = {
  has_variants: true,
  has_variation_2: true,
  materials: [{ id: 'm_red', name: 'Merah' }],
  finishings: {
    main: [{ id: 'f_s', name: 'S' }, { id: 'f_m', name: 'M' }]
  },
  max_order_type: 'per_order',
  combination_rules: [
    { tier1_id: 'm_red', tier2_id: 'f_s', max_order: 2 },
    { tier1_id: 'm_red', tier2_id: 'f_m', max_order: 2 }
  ]
};
assert('8.F. Variants Specific - Partial Same Rule Child', resolveProductMaxOrderInfo(pVarSameRuleChild, { tier1: 'm_red' }).displayText, 'Maksimal 2 pcs per pesanan untuk variasi Merah.');

console.log(`TOTAL: ${passCount} PASS, ${failCount} FAIL`);
