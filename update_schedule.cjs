const fs = require('fs');

const path = 'initial_schedule.json';
const data = JSON.parse(fs.readFileSync(path, 'utf-8'));
const schedule = data.schedule;

// Helper to swap two slots in the schedule
function swap(c, d1, p1, d2, p2) {
  if (!schedule[c]) return;
  if (!schedule[c][d1]) schedule[c][d1] = {};
  if (!schedule[c][d2]) schedule[c][d2] = {};
  
  const temp = schedule[c][d1][p1];
  schedule[c][d1][p1] = schedule[c][d2][p2];
  schedule[c][d2][p2] = temp;
  
  // Clean up undefined
  if (!schedule[c][d1][p1]) delete schedule[c][d1][p1];
  if (!schedule[c][d2][p2]) delete schedule[c][d2][p2];
}

// Task 1: Update Tiếng Anh teachers for specific classes
function updateEnglishTeacher(c, newId, newName) {
  if (!schedule[c]) return;
  for (const day in schedule[c]) {
    for (const p in schedule[c][day]) {
      if (schedule[c][day][p].subject === 'TA') {
        schedule[c][day][p].teacher_id = newId;
        schedule[c][day][p].teacher_name = newName;
      }
    }
  }
}
updateEnglishTeacher('3.4', 't_ta_trang', 'Cô Trang (TA)');
updateEnglishTeacher('3.5', 't_ta_trang', 'Cô Trang (TA)');
updateEnglishTeacher('5.4', 't_ta_tam', 'Cô Tâm (TA)');
updateEnglishTeacher('5.5', 't_ta_tam', 'Cô Tâm (TA)');

// Task 2: Cô Châu (Âm nhạc)
// Monday: class 2.5 period 5 moves to period 6
swap('2.5', 'T2', '5', 'T2', '6');

// Tuesday: class 3.2 period 7 moves to period 5
swap('3.2', 'T3', '7', 'T3', '5');
// Tuesday: class 4.4 period 8 moves to period 7
swap('4.4', 'T3', '8', 'T3', '7');

// Wednesday: class 3.3 period 2 moves to period 1
swap('3.3', 'T4', '2', 'T4', '1');

// Thursday: class 2.4 period 5 moves to period 1
swap('2.4', 'T5', '5', 'T5', '1');
// Thursday: class 3.4 period 4 moves to period 3
swap('3.4', 'T5', '4', 'T5', '3');

// Friday: class 4.3 period 8 moves to period 7
swap('4.3', 'T6', '8', 'T6', '7');

// Task 3: Thầy Phong (GDTC)
// Monday: class 4.4 period 2 moves to period 5
swap('4.4', 'T2', '2', 'T2', '5');
// Monday: class 3.3 period 4 moves to period 7
swap('3.3', 'T2', '4', 'T2', '7');

// Tuesday: class 3.3 period 6 moves to period 2
swap('3.3', 'T3', '6', 'T3', '2');

// Task 4: Cô Trang (TA)
// Tuesday periods 7 & 8 move to Wednesday periods 1 & 2 for class 5.2
swap('5.2', 'T3', '7', 'T4', '1');
swap('5.2', 'T3', '8', 'T4', '2');

fs.writeFileSync(path, JSON.stringify(data, null, 2));
fs.writeFileSync('src/data/initialSchedule.json', JSON.stringify(data, null, 2));
console.log("Done updating schedule");
