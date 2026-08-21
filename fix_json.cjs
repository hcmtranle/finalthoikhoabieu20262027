const fs = require('fs');

const path = 'src/data/initialSchedule.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// Dành riêng khối 1 (1.1 - 1.6)
const t_tatk_avs = 't_tatk_avs';
const tatk_name_avs = 'TA(T-K) AVS';

for (let i = 1; i <= 6; i++) {
  const classId = `1.${i}`;
  const classSched = data.schedule[classId];
  if (!classSched) continue;
  
  for (const day in classSched) {
    for (const period in classSched[day]) {
      const slot = classSched[day][period];
      if (slot.subject === 'TA(T-K)') {
        slot.teacher_id = t_tatk_avs;
        slot.teacher_name = tatk_name_avs;
        delete slot.isCustom; // Remove the custom flag so it doesn't block future syncs
      }
    }
  }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log('Fixed TA(T-K) for Grade 1');
