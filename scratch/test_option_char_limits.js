const assert = require('assert');

console.log('=== RUNNING SIMULATION TEST FOR 20-CHAR VARIATION OPTIONS ===\n');

// Simulate validateOptionField logic
function validateOptionName(tier, val) {
  const isExtraNone = (tier === 'extra_3' && (val.startsWith('Tanpa ')));
  if (!val) {
    return { valid: false, error: 'Wajib diisi' };
  }
  const maxLen = (tier === 'extra_3') ? 15 : 20;
  if (!isExtraNone && val.length > maxLen) {
    return {
      valid: false,
      error: `Opsi yang kamu masukkan terlalu panjang. Silakan masukkan nilai antara 1-${maxLen} karakter`
    };
  }
  return { valid: true, error: '' };
}

// Test cases
const tiersToTest = ['tier1', 'main', 'extra_1', 'extra_2'];

tiersToTest.forEach(tier => {
  console.log(`Testing tier: ${tier}`);
  
  // 15 characters
  const opt15 = 'A'.repeat(15);
  const res15 = validateOptionName(tier, opt15);
  assert.strictEqual(res15.valid, true, `15 chars should be valid for ${tier}`);
  console.log(`  ✓ 15 characters accepted: "${opt15}"`);

  // 16 to 19 characters
  for (let len = 16; len <= 19; len++) {
    const optMid = 'B'.repeat(len);
    const resMid = validateOptionName(tier, optMid);
    assert.strictEqual(resMid.valid, true, `${len} chars should be valid for ${tier}`);
  }
  console.log(`  ✓ 16-19 characters accepted`);

  // Exactly 20 characters
  const opt20 = 'C'.repeat(20);
  const res20 = validateOptionName(tier, opt20);
  assert.strictEqual(res20.valid, true, `20 chars should be valid for ${tier}`);
  console.log(`  ✓ Exactly 20 characters accepted: "${opt20}"`);

  // 21 characters (rejected)
  const opt21 = 'D'.repeat(21);
  const res21 = validateOptionName(tier, opt21);
  assert.strictEqual(res21.valid, false, `21 chars should be rejected for ${tier}`);
  assert.strictEqual(res21.error, 'Opsi yang kamu masukkan terlalu panjang. Silakan masukkan nilai antara 1-20 karakter');
  console.log(`  ✓ 21 characters rejected with correct error message`);
});

// Test extras tier (extra_3)
console.log('\nTesting Extras (extra_3) constraints:');
const ex15 = 'E'.repeat(15);
const resEx15 = validateOptionName('extra_3', ex15);
assert.strictEqual(resEx15.valid, true, '15 chars should be valid for extra_3');
console.log(`  ✓ Extras: 15 characters accepted: "${ex15}"`);

const ex16 = 'F'.repeat(16);
const resEx16 = validateOptionName('extra_3', ex16);
assert.strictEqual(resEx16.valid, false, '16 chars should be rejected for extra_3');
assert.strictEqual(resEx16.error, 'Opsi yang kamu masukkan terlalu panjang. Silakan masukkan nilai antara 1-15 karakter');
console.log(`  ✓ Extras: 16 characters rejected with correct error message: "${resEx16.error}"`);

// Test default none for extras
const exNone = 'Tanpa Layanan Prioritas Panjang';
const resNone = validateOptionName('extra_3', exNone);
assert.strictEqual(resNone.valid, true, 'Tanpa ... option should bypass length constraint');
console.log(`  ✓ Extras: Default "Tanpa ..." option correctly bypasses constraint`);

console.log('\nALL 20-CHAR SIMULATION TESTS PASSED SUCCESSFULLY! ✓\n');

