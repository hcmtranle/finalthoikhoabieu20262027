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
          // CHỈ áp dụng nếu tiết này chưa bị chỉnh sửa thủ công (không có cờ isCustom)
          if (!slot.isCustom) {
            if (slot.subject === 'TA') expectedTeacherId = cConfig.taTeacher;
            else if (slot.subject === 'GDTC') expectedTeacherId = cConfig.gdtcTeacher;
            else if (slot.subject === 'NT(ÂN)') expectedTeacherId = cConfig.anTeacher;
            else if (slot.subject === 'TH') expectedTeacherId = cConfig.thTeacher;
            // Nếu môn do GVCN dạy thì ID là gvcn_...
            else if (['TV', 'Toán', 'ĐĐ', 'TNXH', 'KH', 'LSĐL', 'HĐTN(CĐ)', 'HĐTN(SHL)', 'NT(MT)', 'CN'].includes(slot.subject)) {
              expectedTeacherId = cConfig.gvcn;
            }
          }
          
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

code = code.replace(/  \/\/ Hàm đồng bộ dữ liệu giáo viên từ cấu hình[\s\S]*?const saveSchedule = \(newSched: FullSchedule\) => \{/, syncLogic.trim());

fs.writeFileSync('src/App.tsx', code);
