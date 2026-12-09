const fs = require('fs');
const html = fs.readFileSync('scratch/step1_markup.html', 'utf8');

// Find all section tags and their headings
const lines = html.split('\n');
lines.forEach((line, i) => {
  if (line.includes('id="section-step1-') || line.includes('id="card-step1-') || line.includes('gated')) {
    console.log(`Line ${i + 1}: ${line.trim()}`);
  }
});
