const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: fs.createReadStream('C:/Users/Ubaidillah/.gemini/antigravity/brain/db2af6ad-b91f-4846-8499-28858fef96fe/.system_generated/logs/transcript_full.jsonl')
});

rl.on('line', (line) => {
  if (line.includes('"step_index":20023')) {
    const obj = JSON.parse(line);
    fs.writeFileSync('scratch/current_prompt.txt', obj.content, 'utf8');
    console.log('Saved prompt to scratch/current_prompt.txt');
    process.exit(0);
  }
});
