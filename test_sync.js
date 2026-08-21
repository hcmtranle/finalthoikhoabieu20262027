const fs = require('fs');

// Read JSON
const scheduleData = JSON.parse(fs.readFileSync('src/data/initialSchedule.json', 'utf8'));
let sched = scheduleData.schedule;

// In a real app we'd import config, but here we can just write the logic to be applied in App.tsx
