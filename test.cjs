const fs = require('fs');
const schedule = JSON.parse(fs.readFileSync('src/data/initialSchedule.json')).schedule;
for (const day in schedule['1.4']) {
  for (const period in schedule['1.4'][day]) {
    if (schedule['1.4'][day][period].subject === 'TA(T-K)') {
      console.log(`1.4 - ${day} - ${period}: ${schedule['1.4'][day][period].teacher_name} (${schedule['1.4'][day][period].teacher_id}) isCustom: ${schedule['1.4'][day][period].isCustom}`);
    }
  }
}
for (const day in schedule['1.1']) {
  for (const period in schedule['1.1'][day]) {
    if (schedule['1.1'][day][period].subject === 'TA(T-K)') {
      console.log(`1.1 - ${day} - ${period}: ${schedule['1.1'][day][period].teacher_name} (${schedule['1.1'][day][period].teacher_id}) isCustom: ${schedule['1.1'][day][period].isCustom}`);
    }
  }
}
