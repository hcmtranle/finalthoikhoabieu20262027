const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

const syncLogic = `

  // Hàm đồng bộ dữ liệu giáo viên từ cấu hình (tkbConfig.ts) vào TKB hiện tại
  const syncScheduleWithConfig = (sched: FullSchedule): { hasChanges: boolean, newSched: FullSchedule } => {
    let hasChanges = false;
    const newSched: FullSchedule = JSON.parse(JSON.stringify(sched));

    for (const [classId, classSched] of Object.entries(newSched)) {
      const cConfig = CLASSES_CONFIG[classId];
      if (!cConfig) continue;

      for (const [dayId, daySched] of Object.entries(classSched)) {
        for (const [period, slot] of Object.entries(daySched)) {
          let expectedTeacherId = slot.teacher_id;
          
          // 1. Cập nhật ID giáo viên bộ môn nếu cấu hình lớp có thay đổi
          if (slot.subject === 'TA') expectedTeacherId = cConfig.taTeacher;
          else if (slot.subject === 'GDTC') expectedTeacherId = cConfig.gdtcTeacher;
          else if (slot.subject === 'NT(ÂN)') expectedTeacherId = cConfig.anTeacher;
          else if (slot.subject === 'TH') expectedTeacherId = cConfig.thTeacher;
          
          // Note: Đối với các môn do GVCN dạy, id luôn là gvcn_...
          
          if (slot.teacher_id !== expectedTeacherId) {
            slot.teacher_id = expectedTeacherId;
            hasChanges = true;
          }

          // 2. Cập nhật tên giáo viên (bao gồm GVCN, bộ môn, môn liên kết) từ TEACHERS_CONFIG
          const teacherConfig = TEACHERS_CONFIG[slot.teacher_id];
          if (teacherConfig && slot.teacher_name !== teacherConfig.short) {
            slot.teacher_name = teacherConfig.short;
            hasChanges = true;
          }
        }
      }
    }
    return { hasChanges, newSched };
  };

  const saveSchedule = (newSched: FullSchedule) => {`;

code = code.replace("  const saveSchedule = (newSched: FullSchedule) => {", syncLogic);

const useEffectReplace = `
  useEffect(() => {
    fetch('/api/schedule')
      .then(res => res.json())
      .then(data => {
        if (data && data.schedule) {
          const { hasChanges, newSched } = syncScheduleWithConfig(data.schedule);
          setSchedule(newSched);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSched));
          
          if (hasChanges) {
            // Tự động lưu ngược lại server nếu phát hiện cấu hình giáo viên thay đổi
            fetch('/api/schedule', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ schedule: newSched })
            }).catch(err => console.error("Auto-sync save failed:", err));
          }
        }
      })
      .catch(err => console.error("Could not fetch schedule from server:", err));
  }, []);
`;

code = code.replace(/  useEffect\(\(\) => \{\n    fetch\('\/api\/schedule'\)[\s\S]*?\}, \[\]\);/, useEffectReplace.trim());

fs.writeFileSync('src/App.tsx', code);
