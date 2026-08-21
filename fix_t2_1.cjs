const fs = require('fs');
const path = 'src/data/initialSchedule.json';
const data = JSON.parse(fs.readFileSync(path, 'utf-8'));
const schedule = data.schedule;

for (const c in schedule) {
  // Find where HĐTN(CC) is now for this class
  let currentD, currentP;
  for (const d in schedule[c]) {
    for (const p in schedule[c][d]) {
      if (schedule[c][d][p] && schedule[c][d][p].subject === 'HĐTN(CC)') {
        currentD = d;
        currentP = p;
      }
    }
  }

  // If it's not at T2-1, swap it back to T2-1
  if (currentD && (currentD !== 'T2' || currentP !== '1')) {
    const temp = schedule[c]['T2']['1'];
    schedule[c]['T2']['1'] = schedule[c][currentD][currentP];
    schedule[c][currentD][currentP] = temp;
    console.log(`Restored HĐTN(CC) for ${c} to T2-1`);
  }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
fs.writeFileSync('initial_schedule.json', JSON.stringify(data, null, 2));
