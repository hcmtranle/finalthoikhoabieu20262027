const fs = require('fs');

const path = 'src/data/initialSchedule.json';
const data = JSON.parse(fs.readFileSync(path, 'utf-8'));
const schedule = data.schedule;

// Helper to check if a slot is a GVCN slot
function isGvcnSlot(slot, classId) {
  if (!slot) return false;
  return slot.teacher_id === `gvcn_${classId.replace('.', '_')}`;
}

// Find conflicts
function getConflicts() {
  const teacherSchedule = {};
  for (const c in schedule) {
    for (const d in schedule[c]) {
      for (const p in schedule[c][d]) {
        const slot = schedule[c][d][p];
        if (slot.teacher_id && !slot.teacher_id.startsWith('gvcn_')) {
          const key = `${d}-${p}`;
          if (!teacherSchedule[slot.teacher_id]) teacherSchedule[slot.teacher_id] = {};
          if (!teacherSchedule[slot.teacher_id][key]) teacherSchedule[slot.teacher_id][key] = [];
          teacherSchedule[slot.teacher_id][key].push(c);
        }
      }
    }
  }

  const conflicts = [];
  for (const t in teacherSchedule) {
    for (const k in teacherSchedule[t]) {
      if (teacherSchedule[t][k].length > 1) {
        conflicts.push({
          teacher: t,
          time: k,
          classes: teacherSchedule[t][k]
        });
      }
    }
  }
  return { conflicts, teacherSchedule };
}

let state = getConflicts();
let iterations = 0;

while (state.conflicts.length > 0 && iterations < 100) {
  iterations++;
  const conflict = state.conflicts[0];
  const t = conflict.teacher;
  const [d, p] = conflict.time.split('-');
  const classesToMove = conflict.classes.slice(1); // keep the first one, move the rest
  
  for (const c of classesToMove) {
    // Find an empty or GVCN slot in class `c` that `t` is FREE in
    let swapped = false;
    for (const testD in schedule[c]) {
      if (swapped) break;
      for (const testP in schedule[c][testD]) {
        const targetSlot = schedule[c][testD][testP];
        
        // 1. Is the target slot a GVCN slot?
        if (isGvcnSlot(targetSlot, c)) {
          // 2. Is teacher `t` free at `testD-testP`?
          const timeKey = `${testD}-${testP}`;
          const isFree = !state.teacherSchedule[t][timeKey] || state.teacherSchedule[t][timeKey].length === 0;
          
          // 3. Are there constraints we should avoid? e.g. T2-1 is Chào Cờ, let's avoid moving to T2-1
          if (timeKey === 'T2-1') continue;
          
          if (isFree) {
            // Swap!
            const temp = schedule[c][d][p];
            schedule[c][d][p] = schedule[c][testD][testP];
            schedule[c][testD][testP] = temp;
            console.log(`Swapped ${c} ${d}-${p} with ${testD}-${testP}`);
            swapped = true;
            break;
          }
        }
      }
    }
  }
  
  state = getConflicts();
}

console.log(`Resolved conflicts after ${iterations} iterations. Remaining: ${state.conflicts.length}`);

fs.writeFileSync(path, JSON.stringify(data, null, 2));
fs.writeFileSync('initial_schedule.json', JSON.stringify(data, null, 2));

