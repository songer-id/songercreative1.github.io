const fs = require('fs');

const testPath = 'scratch/test_task210c6f1_validation_and_layout.js';
let content = fs.readFileSync(testPath, 'utf8');

const targetJ = `    console.log('\\n[J. Skenario: Kontainer Tertutup Dibuka Sebelum Fokus]');
    const openClosedContainerCheck = await page.evaluate(() => {
      // Buat elemen buatan di dalam div tersembunyi
      const hiddenContainer = document.createElement('div');
      hiddenContainer.id = 'test-closed-container';
      hiddenContainer.className = 'hidden';
      const testInput = document.createElement('input');
      testInput.id = 'test-hidden-input';
      testInput.type = 'text';
      hiddenContainer.appendChild(testInput);
      document.getElementById('step-pane-1').appendChild(hiddenContainer);

      // Panggil focusAndHighlightValidationTarget
      ProductForm.focusAndHighlightValidationTarget(testInput);

      const isUnhidden = !hiddenContainer.classList.contains('hidden');
      const hasRing = testInput.classList.contains('ring-amber-400');

      // Bersihkan elemen pengujian
      hiddenContainer.remove();

      return { isUnhidden, hasRing };
    });`;

const replacementJ = `    console.log('\\n[J. Skenario: Kontainer Tertutup Dibuka Sebelum Fokus]');
    const openClosedContainerCheck = await page.evaluate(async () => {
      // Buat elemen buatan di dalam div tersembunyi
      const hiddenContainer = document.createElement('div');
      hiddenContainer.id = 'test-closed-container';
      hiddenContainer.className = 'hidden';
      const testInput = document.createElement('input');
      testInput.id = 'test-hidden-input';
      testInput.type = 'text';
      hiddenContainer.appendChild(testInput);
      document.getElementById('step-pane-1').appendChild(hiddenContainer);

      // Panggil focusAndHighlightValidationTarget
      ProductForm.focusAndHighlightValidationTarget(testInput);

      const isUnhidden = !hiddenContainer.classList.contains('hidden');

      // Beri jeda 80ms agar requestAnimationFrame executeScrollAndHighlight selesai berjalan
      await new Promise(r => setTimeout(r, 80));
      const hasRing = testInput.classList.contains('ring-amber-400');

      // Bersihkan elemen pengujian
      hiddenContainer.remove();

      return { isUnhidden, hasRing };
    });`;

content = content.replace(targetJ, replacementJ);
fs.writeFileSync(testPath, content, 'utf8');
console.log('Updated test J in scratch/test_task210c6f1_validation_and_layout.js');
