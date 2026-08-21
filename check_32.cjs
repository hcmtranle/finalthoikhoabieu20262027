const fs = require('fs');
const schedule = JSON.parse(fs.readFileSync('src/data/initialSchedule.json', 'utf8')).schedule['3.2'];

const days = ['T2', 'T3', 'T4', 'T5', 'T6'];
console.log('--- THỜI KHÓA BIỂU LỚP 3.2 (BẢN GỐC AI STUDIO) ---');
for (const day of days) {
  console.log(`\n[ ${day} ]`);
  for (let i = 1; i <= 8; i++) {
    const slot = schedule[day][i.toString()];
    if (slot && slot.subject) {
      console.log(`Tiết ${i}: ${slot.subject.padEnd(12)} - ${slot.teacher_name}`);
    } else {
      console.log(`Tiết ${i}: (Trống)`);
    }
  }
}
