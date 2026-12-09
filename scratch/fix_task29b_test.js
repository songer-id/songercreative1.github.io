const fs = require('fs');
let code = fs.readFileSync('scratch/test_task29b_exhaustive.js', 'utf8');

code = code.replace(/const inpF1Mob = document\.getElementById\('input-card-footer-text-mob'\)\?\.value \|\| '';/g, "const inpF1Mob = (document.getElementById('input-card-footer-text-mob') || document.getElementById('input-card-footer-text-side'))?.value || '';");
code = code.replace(/const inpF2Mob = document\.getElementById\('input-card-footer-2-text-mob'\)\?\.value \|\| '';/g, "const inpF2Mob = (document.getElementById('input-card-footer-2-text-mob') || document.getElementById('input-card-footer-2-text-side'))?.value || '';");

code = code.replace(/const inpId = isMob \? 'input-card-footer-text-mob' : 'input-card-footer-text-side';/g, "const inpId = 'input-card-footer-text-side';");
code = code.replace(/const inp1Id = isMob \? 'input-card-footer-text-mob' : 'input-card-footer-text-side';/g, "const inp1Id = 'input-card-footer-text-side';");
code = code.replace(/const inp2Id = isMob \? 'input-card-footer-2-text-mob' : 'input-card-footer-2-text-side';/g, "const inp2Id = 'input-card-footer-2-text-side';");
code = code.replace(/const bg1Id = isMob \? 'cfg-footer-bg-color-mob' : 'cfg-footer-bg-color-side';/g, "const bg1Id = 'cfg-footer-bg-color-side';");
code = code.replace(/const bg2Id = isMob \? 'cfg-footer-2-bg-color-mob' : 'cfg-footer-2-bg-color-side';/g, "const bg2Id = 'cfg-footer-2-bg-color-side';");

fs.writeFileSync('scratch/test_task29b_exhaustive.js', code, 'utf8');
console.log('Fixed test_task29b_exhaustive.js for Task 2.9D-B Step 1 placement.');
