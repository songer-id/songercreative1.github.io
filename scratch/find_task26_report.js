const fs = require('fs');

const transcriptPath = 'C:\\Users\\Ubaidillah\\.gemini\\antigravity\\brain\\db2af6ad-b91f-4846-8499-28858fef96fe\\.system_generated\\logs\\transcript.jsonl';
const lines = fs.readFileSync(transcriptPath, 'utf8').trim().split('\n');

for (let i = 0; i < lines.length; i++) {
  const obj = JSON.parse(lines[i]);
  if (obj.type === 'PLANNER_RESPONSE' && obj.content && (obj.content.includes('TASK 2.6') || obj.content.includes('Task 2.6') || obj.content.includes('AUDIT MODAL POPUP UJI COBA'))) {
    console.log('Found Task 2.6 response at step_index:', obj.step_index);
    console.log(obj.content.slice(0, 1500));
    break;
  }
}
