import * as XLSX from 'xlsx';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SCHOOL_CONFIG, SUBJECT_COLORS, TEACHERS_CONFIG, TIME_SLOTS } from '../data/tkbConfig';
import { ClassSchedule, FullSchedule, TeacherLessonPlan } from '../types/tkb';
import { generateTeacherLessonPlans } from './solver';

/**
 * Tạo file Excel mẫu (.xlsx) để thầy/cô tải về, chỉnh sửa TKB cho 1 lớp cụ thể
 */
export function generateClassTemplateExcel(classId: string) {
  const cInfo = CLASSES_CONFIG[classId];
  const className = `Lớp ${classId}`;

  // Tiêu đề & Metadata
  const wsData: (string | number)[][] = [
    [SCHOOL_CONFIG.name.toUpperCase()],
    [`THỜI KHÓA BIỂU MẪU - ${className.toUpperCase()}`],
    [`Năm học: ${SCHOOL_CONFIG.year} | Giáo viên chủ nhiệm: ${cInfo ? cInfo.gvcnName : ''}`],
    [],
    ["HƯỚNG DẪN:", "Điền 'Mã Môn' và 'Mã hoặc Tên Giáo Viên' vào các ô tương ứng. Để trống nếu không có tiết."],
    [],
    ["Buổi", "Tiết", "Thời gian", "Thứ Hai (T2) - Mã Môn", "Thứ Hai (T2) - GV", "Thứ Ba (T3) - Mã Môn", "Thứ Ba (T3) - GV", "Thứ Tư (T4) - Mã Môn", "Thứ Tư (T4) - GV", "Thứ Năm (T5) - Mã Môn", "Thứ Năm (T5) - GV", "Thứ Sáu (T6) - Mã Môn", "Thứ Sáu (T6) - GV"]
  ];

  for (let p = 1; p <= 8; p++) {
    const timeSlot = TIME_SLOTS.find(ts => ts.period === p);
    const session = p <= 4 ? "Sáng" : "Chiều";
    const time = timeSlot ? timeSlot.time : "";

    wsData.push([
      session,
      `Tiết ${p}`,
      time,
      "", "", // T2
      "", "", // T3
      "", "", // T4
      "", "", // T5
      "", ""  // T6
    ]);
  }

  // Thêm bảng hướng dẫn mã môn học
  wsData.push([]);
  wsData.push(["DANH MỤC MÃ MÔN HỌC CHUẨN:"]);
  wsData.push(["Mã Môn", "Tên Môn Học Đầy Đủ", "Ghi chú"]);
  for (const [code, name] of Object.entries(PRINT_SUBJECT_NAMES)) {
    wsData.push([code, name, "Nhập chính xác mã môn vào cột Mã Môn"]);
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths
  ws['!cols'] = [
    { wch: 10 }, { wch: 10 }, { wch: 14 },
    { wch: 18 }, { wch: 18 },
    { wch: 18 }, { wch: 18 },
    { wch: 18 }, { wch: 18 },
    { wch: 18 }, { wch: 18 },
    { wch: 18 }, { wch: 18 }
  ];

  XLSX.utils.book_append_sheet(wb, ws, `TKB_Lop_${classId}`);
  XLSX.writeFile(wb, `Mau_TKB_Lop_${classId}_${SCHOOL_CONFIG.yearShort}.xlsx`);
}

/**
 * Đọc và phân tích file Excel / CSV upload cho 1 lớp cụ thể
 */
export async function parseUploadedClassFile(file: File, classId: string, currentSchedule: FullSchedule): Promise<{
  success: boolean;
  newSchedule?: ClassSchedule;
  errors: string[];
  warnings: string[];
  totalAssigned: number;
}> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData: (string | number)[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const errors: string[] = [];
        const warnings: string[] = [];
        const newClassSchedule: ClassSchedule = {
          "T2": {}, "T3": {}, "T4": {}, "T5": {}, "T6": {}
        };

        const cInfo = CLASSES_CONFIG[classId];
        const defaultGVCNId = cInfo ? cInfo.gvcn : `gvcn_${classId.replace('.', '_')}`;
        const defaultGVCNName = cInfo ? cInfo.gvcnShort : `GVCN ${classId}`;

        // Tìm hàng header chứa các Thứ
        let headerRowIndex = -1;
        let dayColMap: { [dayId: string]: { subCol: number; teacherCol: number } } = {};

        for (let r = 0; r < Math.min(jsonData.length, 15); r++) {
          const row = jsonData[r];
          if (!row || !Array.isArray(row)) continue;

          const rowStr = row.map(cell => String(cell || '').trim().toLowerCase()).join(' ');
          if (rowStr.includes('thứ hai') || rowStr.includes('thứ 2') || rowStr.includes('t2') || rowStr.includes('thứ ba')) {
            headerRowIndex = r;

            // Map cột cho từng ngày
            DAYS_CONFIG.forEach(d => {
              const dCode = d.id.toLowerCase();
              const dName = d.name.toLowerCase();
              const dFull = d.fullName.toLowerCase();

              for (let c = 0; c < row.length; c++) {
                const cellVal = String(row[c] || '').trim().toLowerCase();
                if (cellVal.includes(dCode) || cellVal.includes(dName) || cellVal.includes(dFull)) {
                  dayColMap[d.id] = {
                    subCol: c,
                    teacherCol: c + 1
                  };
                  break;
                }
              }
            });
            break;
          }
        }

        // Nếu không tìm thấy cấu trúc chuẩn theo bảng ngang, thử kiểm tra bảng dọc
        if (headerRowIndex === -1 || Object.keys(dayColMap).length === 0) {
          // Fallback map mặc định (Cột 3: T2 môn, Cột 4: T2 GV, ...)
          dayColMap = {
            "T2": { subCol: 3, teacherCol: 4 },
            "T3": { subCol: 5, teacherCol: 6 },
            "T4": { subCol: 7, teacherCol: 8 },
            "T5": { subCol: 9, teacherCol: 10 },
            "T6": { subCol: 11, teacherCol: 12 }
          };
          headerRowIndex = 6;
        }

        let assignedCount = 0;

        // Duyệt qua các hàng chứa Tiết 1 -> Tiết 8
        for (let r = headerRowIndex + 1; r < jsonData.length; r++) {
          const row = jsonData[r];
          if (!row || !Array.isArray(row) || row.length === 0) continue;

          // Tìm xem hàng này là Tiết mấy
          const firstCells = [row[0], row[1], row[2]].map(c => String(c || '').trim());
          let periodNum = 0;

          for (const cell of firstCells) {
            const match = cell.match(/(?:tiết|t|period)\s*(\d)/i) || cell.match(/^(\d)$/);
            if (match) {
              periodNum = parseInt(match[1], 10);
              break;
            }
          }

          if (periodNum < 1 || periodNum > 8) continue;
          const pKey = periodNum.toString();

          // Lấy dữ liệu từng ngày
          for (const day of DAYS_CONFIG) {
            const cols = dayColMap[day.id];
            if (!cols) continue;

            const rawSub = String(row[cols.subCol] || '').trim();
            const rawTeacher = String(row[cols.teacherCol] || '').trim();

            if (!rawSub) continue; // Không có tiết

            // Chuẩn hóa tên/mã môn
            let matchedCode = "";
            for (const [code, name] of Object.entries(PRINT_SUBJECT_NAMES)) {
              if (rawSub.toLowerCase() === code.toLowerCase() || rawSub.toLowerCase() === name.toLowerCase()) {
                matchedCode = code;
                break;
              }
            }

            // Fuzzy match môn học
            if (!matchedCode) {
              for (const [code, name] of Object.entries(PRINT_SUBJECT_NAMES)) {
                if (name.toLowerCase().includes(rawSub.toLowerCase()) || rawSub.toLowerCase().includes(name.toLowerCase())) {
                  matchedCode = code;
                  break;
                }
              }
            }

            if (!matchedCode) {
              matchedCode = rawSub;
              warnings.push(`Dòng ${r + 1} (${day.name}, Tiết ${periodNum}): Môn '${rawSub}' không nằm trong danh mục chuẩn.`);
            }

            // Xác định giáo viên
            let tId = "";
            let tName = "";

            if (rawTeacher) {
              // Tìm theo ID hoặc tên GV
              for (const [id, tInfo] of Object.entries(TEACHERS_CONFIG)) {
                if (id.toLowerCase() === rawTeacher.toLowerCase() ||
                    tInfo.name.toLowerCase().includes(rawTeacher.toLowerCase()) ||
                    tInfo.short.toLowerCase().includes(rawTeacher.toLowerCase())) {
                  tId = id;
                  tName = tInfo.short;
                  break;
                }
              }
            }

            // Nếu không ghi GV, tự động gán theo cấu hình lớp
            if (!tId) {
              if (matchedCode === "TA" && cInfo?.taTeacher) {
                tId = cInfo.taTeacher;
                tName = TEACHERS_CONFIG[cInfo.taTeacher]?.short || "GV Tiếng Anh";
              } else if (matchedCode === "GDTC" && cInfo?.gdtcTeacher) {
                tId = cInfo.gdtcTeacher;
                tName = TEACHERS_CONFIG[cInfo.gdtcTeacher]?.short || "GV Thể dục";
              } else if (matchedCode === "NT(ÂN)" && cInfo?.anTeacher) {
                tId = cInfo.anTeacher;
                tName = TEACHERS_CONFIG[cInfo.anTeacher]?.short || "Cô Châu (Âm nhạc)";
              } else if (matchedCode === "TH" && cInfo?.thTeacher) {
                tId = cInfo.thTeacher;
                tName = TEACHERS_CONFIG[cInfo.thTeacher]?.short || "Thầy Thái (Tin học)";
              } else if (matchedCode === "HĐTN(CC)") {
                tId = "t_tpt_nhi";
                tName = "Cô Yến Nhi (TPT)";
              } else if (matchedCode === "TA(T-K)") {
                if (cInfo?.grade === 1) tId = "t_tatk_avs";
                else if (cInfo?.grade >= 2) tId = "t_tatk_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV TA(T-K)";
              } else if (matchedCode === "TA(BN)") {
                if (cInfo?.grade <= 2) tId = "t_tabn_1";
                else if (cInfo?.grade <= 4) tId = "t_tabn_2";
                else tId = "t_tabn_3";
                tName = TEACHERS_CONFIG[tId]?.short || "GV TA(BN)";
              } else if (matchedCode === "CDS") {
                if (cInfo?.grade <= 2) tId = "t_cds_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV CDS";
              } else if (matchedCode === "CLB Stem") {
                tId = "t_stem_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV Stem";
              } else if (matchedCode === "CLB KNS") {
                tId = "t_kns_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV KNS";
              } else if (matchedCode === "CLB Toán TD") {
                tId = "t_toantuduy_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV Toán TD";
              } else if (matchedCode === "IC3") {
                tId = "t_ic3_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV IC3";
              } else if (["TV", "Toán", "ĐĐ", "TNXH", "KH", "LSĐL", "HĐTN(CĐ)", "HĐTN(SHL)", "NT(MT)", "CN"].includes(matchedCode)) {
                tId = defaultGVCNId;
                tName = defaultGVCNName;
              } else {
                tId = defaultGVCNId;
                tName = defaultGVCNName;
              }
            }

            newClassSchedule[day.id][pKey] = {
              subject: matchedCode,
              teacher_id: tId,
              teacher_name: tName,
              isCustom: true
            };
            assignedCount++;
          }
        }

        if (assignedCount === 0) {
          resolve({
            success: false,
            errors: ["Không đọc được tiết học nào từ file tải lên! Vui lòng tải file mẫu Excel và nhập lại."],
            warnings,
            totalAssigned: 0
          });
          return;
        }

        // Bổ sung các tiết chưa có từ lịch cũ nếu cần
        const existingClassSchedule = currentSchedule[classId] || {};
        for (const day of DAYS_CONFIG) {
          for (let p = 1; p <= 8; p++) {
            const pKey = p.toString();
            if (!newClassSchedule[day.id][pKey] && existingClassSchedule[day.id]?.[pKey]) {
              // Giữ lại hoặc để trống
            }
          }
        }

        resolve({
          success: true,
          newSchedule: newClassSchedule,
          errors,
          warnings,
          totalAssigned: assignedCount
        });
      } catch (err: any) {
        resolve({
          success: false,
          errors: [`Lỗi khi đọc file Excel: ${err.message || 'File không đúng định dạng'}`],
          warnings: [],
          totalAssigned: 0
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: ["Lỗi đọc file từ máy tính!"],
        warnings: [],
        totalAssigned: 0
      });
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Xuất TKB lớp ra file Excel (.xlsx)
 */
export function exportClassToExcel(classId: string, schedule: FullSchedule) {
  const cInfo = CLASSES_CONFIG[classId];
  const classData = schedule[classId] || {};

  const wsData: (string | number)[][] = [
    [SCHOOL_CONFIG.district.toUpperCase()],
    [SCHOOL_CONFIG.name.toUpperCase()],
    [],
    [`THỜI KHÓA BIỂU LỚP ${classId.toUpperCase()}`],
    [`Năm học ${SCHOOL_CONFIG.year} | Giáo viên chủ nhiệm: ${cInfo ? cInfo.gvcnName : ''}`],
    [],
    ["Buổi", "Tiết", "Thời gian", "Thứ Hai (T2)", "Thứ Ba (T3)", "Thứ Tư (T4)", "Thứ Năm (T5)", "Thứ Sáu (T6)"]
  ];

  for (let p = 1; p <= 8; p++) {
    const timeSlot = TIME_SLOTS.find(ts => ts.period === p);
    const session = p <= 4 ? "Sáng" : "Chiều";
    const time = timeSlot ? timeSlot.time : "";

    const row: (string | number)[] = [session, `Tiết ${p}`, time];

    DAYS_CONFIG.forEach(d => {
      const slot = classData[d.id]?.[p.toString()];
      if (slot && slot.subject) {
        const subName = PRINT_SUBJECT_NAMES[slot.subject] || slot.subject;
        row.push(`${subName}\n(${slot.teacher_name || ''})`);
      } else {
        row.push("-");
      }
    });

    wsData.push(row);
  }

  // Chữ ký chân trang
  wsData.push([]);
  wsData.push(["", "", "", "HIỆU TRƯỞNG", "", "", "GIÁO VIÊN CHỦ NHIỆM"]);
  wsData.push(["", "", "", "(Ký và ghi rõ họ tên)", "", "", "(Ký và ghi rõ họ tên)"]);
  wsData.push([]);
  wsData.push([]);
  wsData.push(["", "", "", SCHOOL_CONFIG.principal, "", "", cInfo ? cInfo.gvcnName : '']);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [
    { wch: 10 }, { wch: 10 }, { wch: 14 },
    { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }
  ];

  XLSX.utils.book_append_sheet(wb, ws, `TKB_${classId}`);
  XLSX.writeFile(wb, `TKB_Lop_${classId}_${SCHOOL_CONFIG.yearShort}.xlsx`);
}

/**
 * Xuất Lịch Báo Giảng tuần của Giáo viên ra file Excel (.xlsx)
 */
export function exportTeacherLessonPlanToExcel(teacherId: string, lessonPlan: TeacherLessonPlan) {
  const wsData: (string | number)[][] = [
    [SCHOOL_CONFIG.district.toUpperCase()],
    [SCHOOL_CONFIG.name.toUpperCase()],
    [],
    [`LỊCH BÁO GIẢNG TUẦN - GIÁO VIÊN: ${lessonPlan.teacherName.toUpperCase()}`],
    [`Môn / Phụ trách: ${lessonPlan.subject} | Tổng số tiết dạy/tuần: ${lessonPlan.totalPeriods} tiết | Năm học ${SCHOOL_CONFIG.year}`],
    [],
    ["Thứ / Ngày", "Buổi", "Tiết", "Thời gian", "Lớp", "Mã Môn", "Tên Môn Học", "Nội Dung / Tiết PPCT", "Ghi Chú"]
  ];

  for (const row of lessonPlan.scheduleRows) {
    wsData.push([
      row.dayName,
      row.session,
      `Tiết ${row.period}`,
      row.time,
      `Lớp ${row.classId}`,
      row.subjectCode,
      row.subjectName,
      row.lessonName || '',
      row.isConflict ? "⚠️ TRÙNG TIẾT GIẢNG DẠY" : (row.note || '')
    ]);
  }

  // Footer & Chữ ký
  wsData.push([]);
  wsData.push(["", "", "", "", "DUYỆT CỦA BGH / TỔ TRƯỞNG", "", "", "GIÁO VIÊN BÁO GIẢNG"]);
  wsData.push(["", "", "", "", "(Ký và ghi rõ họ tên)", "", "", "(Ký và ghi rõ họ tên)"]);
  wsData.push([]);
  wsData.push([]);
  wsData.push(["", "", "", "", SCHOOL_CONFIG.principal, "", "", lessonPlan.teacherName]);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [
    { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 14 },
    { wch: 12 }, { wch: 12 }, { wch: 22 }, { wch: 28 }, { wch: 24 }
  ];

  XLSX.utils.book_append_sheet(wb, ws, `LichBaoGiang_${teacherId.slice(0, 15)}`);
  XLSX.writeFile(wb, `Lich_Bao_Giang_${lessonPlan.teacherName.replace(/\s+/g, '_')}_${SCHOOL_CONFIG.yearShort}.xlsx`);
}

/**
 * Xuất trọn bộ Lịch Báo Giảng của tất cả Giáo viên Bộ Môn ra 1 file Excel tổng hợp
 */
export function exportAllSpecialistsLessonPlansToExcel(schedule: FullSchedule) {
  const teacherPlans = generateTeacherLessonPlans(schedule);
  const specialistPlans = Object.values(teacherPlans).filter(p => p.teacherType === 'specialist' || p.teacherType === 'partner');

  const wsData: (string | number)[][] = [
    [SCHOOL_CONFIG.district.toUpperCase()],
    [SCHOOL_CONFIG.name.toUpperCase()],
    [],
    [`TỔNG HỢP LỊCH BÁO GIẢNG TẤT CẢ GIÁO VIÊN BỘ MÔN & LIÊN KẾT`],
    [`Năm học ${SCHOOL_CONFIG.year} | Tổng số: ${specialistPlans.length} Giáo viên | Xuất ngày: ${new Date().toLocaleDateString('vi-VN')}`],
    [],
    ["STT", "Họ và Tên Giáo Viên", "Phân Loại", "Môn Học", "Thứ / Ngày", "Buổi", "Tiết", "Lớp", "Tên Môn Học", "Trạng Thái"]
  ];

  let stt = 1;
  for (const plan of specialistPlans) {
    for (const row of plan.scheduleRows) {
      wsData.push([
        stt++,
        plan.teacherName,
        plan.teacherType === 'specialist' ? "GV Bộ môn" : "GV Liên kết",
        plan.subject,
        row.dayName,
        row.session,
        `Tiết ${row.period}`,
        `Lớp ${row.classId}`,
        row.subjectName,
        row.isConflict ? "⚠️ TRÙNG TIẾT" : "Bình thường"
      ]);
    }
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [
    { wch: 6 }, { wch: 24 }, { wch: 14 }, { wch: 20 },
    { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 24 }, { wch: 16 }
  ];

  XLSX.utils.book_append_sheet(wb, ws, `TongHop_BaoGiang_GVBM`);
  XLSX.writeFile(wb, `TongHop_LichBaoGiang_GVBM_${SCHOOL_CONFIG.yearShort}.xlsx`);
}
