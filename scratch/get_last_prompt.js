const fs = require('fs');
const readline = require('readline');

async function findLastUserRequest() {
  const fileStream = fs.createReadStream('C:\\Users\\Ubaidillah\\.gemini\\antigravity\\brain\\db2af6ad-b91f-4846-8499-28858fef96fe\\.system_generated\\logs\\transcript_full.jsonl');
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lastUser = null;
  for await (const line of rl) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.source === 'USER_EXPLICIT' || obj.type === 'USER_INPUT') {
        lastUser = obj;
      }
    } catch (e) {}
  }
  if (lastUser) {
    console.log("=== LAST USER REQUEST ===");
    console.log(lastUser.content);
    fs.writeFileSync('scratch/last_prompt_7b.txt', lastUser.content, 'utf8');
  } else {
    console.log("None found");
  }
}

findLastUserRequest();
