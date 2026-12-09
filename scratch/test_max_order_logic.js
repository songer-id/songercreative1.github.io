const assert = require('assert');

// Test date helpers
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

function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const clean = dateStr.trim();
  if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
      const dt = new Date(y, m, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
      return dt;
    }
  }
  const parts = clean.split('-');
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
  return `${year}-${month}-${day}`;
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

console.log('--- TEST 1: Date Formatting ---');
assert.strictEqual(formatDisplayDateDDMMYYYY('2026-11-20'), '20/11/2026');
assert.strictEqual(formatDisplayDateDDMMYYYY('20/11/2026'), '20/11/2026');
assert.strictEqual(parseDisplayDateToISO('20/11/2026'), '2026-11-20');
assert.strictEqual(parseDisplayDateToISO('2026-11-20'), '2026-11-20');
console.log('✔ Date formatting passed!');

console.log('--- TEST 2: Recurring Cycles ---');
const sDate = '2026-11-01';
const days = 7;
// 2 cycles = 14 days -> end date = 2026-11-14
const eDate2Cycles = addDaysToDate(sDate, (2 * days) - 1);
assert.strictEqual(eDate2Cycles, '2026-11-14');
assert.strictEqual(isValidRecurringEndDate(sDate, eDate2Cycles, days), true);
assert.strictEqual(getRecurringCycleCount(sDate, eDate2Cycles, days), 2);
console.log('✔ Recurring cycle checks passed!');

console.log('ALL TESTS PASSED!');

