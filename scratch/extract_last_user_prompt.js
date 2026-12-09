const fs = require('fs');
const readline = require('readline');

async function main() {
  const fileStream = fs.createReadStream('C:/Users/Ubaidillah/.gemini/antigravity/brain/db2af6ad-b91f-4846-8499-28858fef96fe/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lastUserStep = null;
  for await (const line of rl) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.type === 'USER_INPUT' || obj.source === 'USER_EXPLICIT') {
        lastUserStep = obj;
      }
    } catch (e) {}
  }

  if (lastUserStep) {
    console.log('Last user step_index:', lastUserStep.step_index);
    console.log('Content preview:');
    console.log(lastUserStep.content);
    fs.writeFileSync('scratch/last_user_prompt_full.txt', lastUserStep.content || '', 'utf8');
  }
}
main();
