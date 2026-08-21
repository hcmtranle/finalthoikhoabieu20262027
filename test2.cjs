const fs = require('fs');
const schedule = JSON.parse(fs.readFileSync('src/data/initialSchedule.json')).schedule;

const partnerSubjects = ['TA(BN)', 'TA(T-K)', 'IC3', 'CDS', 'CLB Stem', 'CLB KNS', 'CLB Toán TD'];

for (const classId in schedule) {
  const teachers = {};
  for (const day in schedule[classId]) {
    for (const period in schedule[classId][day]) {
      const slot = schedule[classId][day][period];
      if (partnerSubjects.includes(slot.subject)) {
        if (!teachers[slot.subject]) teachers[slot.subject] = new Set();
        teachers[slot.subject].add(slot.teacher_id);
      }
    }
  }
  
  let out = `Lớp ${classId}: `;
  for (const sub in teachers) {
    out += `${sub}: ${Array.from(teachers[sub]).join(', ')} | `;
  }
  console.log(out);
}
