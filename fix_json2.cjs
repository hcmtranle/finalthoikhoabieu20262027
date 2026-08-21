const fs = require('fs');

const path = 'src/data/initialSchedule.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

for (let i = 1; i <= 6; i++) {
  const classId = `1.${i}`;
  const classSched = data.schedule[classId];
  if (!classSched) continue;
  
  for (const day in classSched) {
    for (const period in classSched[day]) {
      const slot = classSched[day][period];
      if (slot.subject === 'CDS') {
        slot.teacher_id = 't_cds_1';
        slot.teacher_name = 'GV CDS (1)';
        delete slot.isCustom; 
      }
    }
  }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log('Fixed CDS for Grade 1');
