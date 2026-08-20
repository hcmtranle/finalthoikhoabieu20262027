import React, { useState } from 'react';
import { DAYS_CONFIG, PRINT_SUBJECT_NAMES, SCHOOL_CONFIG, SUBJECT_COLORS, TEACHERS_CONFIG, TIME_SLOTS } from '../data/tkbConfig';
import { FullSchedule } from '../types/tkb';
import { exportAllSpecialistsLessonPlansToExcel, exportTeacherLessonPlanToExcel } from '../utils/excelHelper';
import { exportClassTimetableToPdf, printElementDirectly } from '../utils/pdfExportHelper';
import { generateTeacherLessonPlans } from '../utils/solver';
import { AdminReportHeader } from './AdminReportHeader';

interface TeacherViewProps {
  schedule: FullSchedule;
  selectedTeacher: string;
  onSelectTeacher: (teacherId: string) => void;
  onTriggerSync: () => void;
  isAdmin?: boolean;
}

export const TeacherView: React.FC<TeacherViewProps> = ({
  schedule,
  selectedTeacher,
  onSelectTeacher,
  onTriggerSync,
  isAdmin = false
}) => {
  const [selectedType, setSelectedType] = useState<string>('specialist'); // 'all' | 'specialist' | 'partner' | 'gvcn'
  const [viewMode, setViewMode] = useState<'grid' | 'plan'>('grid'); // 'grid' (Trang 1: Lưới tuần) | 'plan' (Trang 2: Sổ báo giảng chi tiết)
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const teacherPlans = generateTeacherLessonPlans(schedule);
  const currentPlan = teacherPlans[selectedTeacher] || {
    teacherId: selectedTeacher,
    teacherName: TEACHERS_CONFIG[selectedTeacher]?.name || selectedTeacher,
    teacherType: TEACHERS_CONFIG[selectedTeacher]?.type || "specialist",
    subject: TEACHERS_CONFIG[selectedTeacher]?.subject || "Chuyên môn",
    totalPeriods: 0,
    periodsByDay: { "T2": 0, "T3": 0, "T4": 0, "T5": 0, "T6": 0 },
    scheduleRows: [],
    conflicts: []
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const modeSuffix = viewMode === 'grid' ? 'TKB_Luoi' : 'So_Bao_Giang';
      await exportClassTimetableToPdf('teacherTimetablePrintArea', `${currentPlan.teacherName.replace(/\s+/g, '_')}_${modeSuffix}`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const tInfo = TEACHERS_CONFIG[selectedTeacher];

  // Lọc danh sách GV theo type
  const filteredTeachers = Object.keys(TEACHERS_CONFIG).filter(tId => {
    if (selectedType === 'all') return true;
    return TEACHERS_CONFIG[tId].type === selectedType;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Control & Filter Bar (No Print) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 no-print">
        
        {/* Hàng 1: Bộ lọc loại GV & Chọn GV */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Nhóm GV:</span>
            {[
              { id: 'specialist', label: 'Bộ môn & TPT (9 GV)' },
              { id: 'partner', label: 'GV Liên kết (18 GV)' },
              { id: 'gvcn', label: 'Chủ nhiệm (29 GVCN)' },
              { id: 'all', label: 'Tất cả (57 GV)' }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => {
                  setSelectedType(type.id);
                  if (type.id !== 'all' && TEACHERS_CONFIG[selectedTeacher]?.type !== type.id) {
                    const firstInType = Object.keys(TEACHERS_CONFIG).find(t => TEACHERS_CONFIG[t].type === type.id);
                    if (firstInType) onSelectTeacher(firstInType);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedType === type.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* Teacher Dropdown / Quick Select */}
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Chọn Giáo Viên:</label>
            <select
              value={selectedTeacher}
              onChange={(e) => onSelectTeacher(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-slate-900 text-xs sm:text-sm font-bold rounded-xl focus:ring-2 focus:ring-blue-500 block p-2 sm:p-2.5 shadow-sm max-w-xs"
            >
              {filteredTeachers.map(tId => {
                const item = TEACHERS_CONFIG[tId];
                const plan = teacherPlans[tId];
                return (
                  <option key={tId} value={tId}>
                    {item.short} — {item.name} ({plan?.totalPeriods || 0} tiết)
                  </option>
                );
              })}
            </select>
          </div>

        </div>

        {/* Hàng 2: Toolbar & Chuyển chế độ Lịch Báo Giảng / Lưới Tuần */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Switch View Mode */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Trình bày:</span>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'grid'
                  ? 'bg-indigo-700 text-white shadow-md ring-2 ring-indigo-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Trình bày Thời khóa biểu tuần dạng lưới (giống cách trình bày của GVCN)"
            >
              <span>📊</span>
              <span>Trang 1: Bảng TKB Tuần (Dạng Lưới)</span>
            </button>

            <button
              onClick={() => setViewMode('plan')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'plan'
                  ? 'bg-indigo-700 text-white shadow-md ring-2 ring-indigo-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Trình bày Lịch Báo Giảng tuần chi tiết (Phân phối chương trình)"
            >
              <span>📑</span>
              <span>Trang 2: Sổ Báo Giảng Chi Tiết (PPCT)</span>
            </button>
          </div>

          {/* Action Buttons for Teacher View */}
          <div className="flex items-center gap-2 flex-wrap">
            
            {/* Lệnh In A4 Ngang */}
            <button
              onClick={() => printElementDirectly('teacherTimetablePrintArea', `BaoGiang_${currentPlan.teacherName}`)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
              title="In trực tiếp Lịch Báo Giảng / TKB Giáo viên (Khổ ngang A4 chuẩn)"
            >
              <span>🖨️</span>
              <span>In A4 Ngang</span>
            </button>

            {/* Xuất file PDF A4 Ngang */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
              title="Xuất file PDF Lịch Báo Giảng / TKB Giáo viên (Khổ ngang A4 chuẩn 1 mặt giấy)"
            >
              <span>{isExportingPdf ? "⏳" : "📄"}</span>
              <span>{isExportingPdf ? "Đang xuất PDF..." : "Xuất PDF (A4 Ngang)"}</span>
            </button>

            {/* Nút cập nhật lịch báo giảng - Chỉ hiển thị khi đăng nhập quyền Admin */}
            {isAdmin && (
              <button
                onClick={onTriggerSync}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
                title="Quét lại toàn bộ 29 lớp và làm mới lịch báo giảng cho tất cả giáo viên"
              >
                <span>🔄</span>
                <span>Cập Nhật Báo Giảng</span>
              </button>
            )}

            {/* Xuất Excel GV hiện tại */}
            <button
              onClick={() => exportTeacherLessonPlanToExcel(selectedTeacher, currentPlan)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
              title="Xuất lịch báo giảng của giáo viên này ra file Excel (.xlsx)"
            >
              <span>📥</span>
              <span>Xuất Excel Báo Giảng GV</span>
            </button>

            {/* Xuất Toàn Bộ Tổ Bộ Môn */}
            <button
              onClick={() => exportAllSpecialistsLessonPlansToExcel(schedule)}
              className="px-3 py-1.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
              title="Xuất file Excel tổng hợp lịch báo giảng của toàn bộ 27 giáo viên bộ môn và liên kết"
            >
              <span>📑</span>
              <span>Xuất Trọn Bộ Tổ Bộ Môn</span>
            </button>

          </div>

        </div>

      </div>

      {/* Cảnh báo xung đột nếu có */}
      {currentPlan.conflicts.length > 0 && (
        <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl text-rose-900 text-xs sm:text-sm font-medium space-y-1 shadow-sm">
          <div className="font-bold flex items-center gap-2 text-rose-700 text-sm">
            <span>⚠️</span>
            <span>CẢNH BÁO TRÙNG TIẾT GIẢNG DẠY ({currentPlan.conflicts.length} VỊ TRÍ):</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-xs text-rose-800">
            {currentPlan.conflicts.map((c, idx) => (
              <li key={idx}><strong>{c}</strong></li>
            ))}
          </ul>
        </div>
      )}

      {/* 2. MAIN TEACHER CONTAINER (IN A4 LANDSCAPE CHUẨN) */}
      <div id="teacherTimetablePrintArea" className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Header Hành chính Chuẩn */}
        <AdminReportHeader subTitle="Tổ Chuyên Môn / Bộ Môn • Năm học 2026 - 2027" />

        {/* Tiêu đề Báo Giảng / TKB */}
        <div className="text-center py-2 space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 tracking-tight uppercase flex items-center justify-center gap-2">
            <span>👩‍🏫</span>
            <span>{viewMode === 'plan' ? 'LỊCH BÁO GIẢNG TUẦN' : 'THỜI KHÓA BIỂU GIẢNG DẠY'} — {currentPlan.teacherName.toUpperCase()}</span>
          </h2>
          <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center justify-center gap-3">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-bold">
              Phụ trách: {tInfo?.subject || currentPlan.subject}
            </span>
            <span>•</span>
            <span>Phân công: <strong>{tInfo?.assigned || "Theo kế hoạch"}</strong></span>
            <span>•</span>
            <span>Tổng số: <strong className="text-indigo-700">{currentPlan.totalPeriods} tiết / tuần</strong></span>
            <span>•</span>
            <span className="text-slate-500 text-xs">
              (T2: {currentPlan.periodsByDay['T2'] || 0} | T3: {currentPlan.periodsByDay['T3'] || 0} | T4: {currentPlan.periodsByDay['T4'] || 0} | T5: {currentPlan.periodsByDay['T5'] || 0} | T6: {currentPlan.periodsByDay['T6'] || 0})
            </span>
          </div>
        </div>

        {/* TRÌNH BÀY DẠNG 1: BẢNG LƯỚI THỜI KHÓA BIỂU TUẦN CỦA GV (GIỐNG GVCN) */}
        {viewMode === 'grid' ? (
          <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-inner">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-900 text-white font-bold text-xs uppercase tracking-wider">
                  <th className="p-2.5 border-r border-indigo-700 w-16">Buổi</th>
                  <th className="p-2.5 border-r border-indigo-700 w-16">Tiết</th>
                  <th className="p-2.5 border-r border-indigo-700 w-24">Thời gian</th>
                  {DAYS_CONFIG.map(day => (
                    <th key={day.id} className="p-2.5 border-r border-indigo-700 last:border-r-0 min-w-[140px]">
                      <div className="font-black text-sm text-yellow-300">{day.name}</div>
                      <div className="text-[10px] font-medium text-blue-200">
                        {currentPlan.periodsByDay[day.id] || 0} tiết dạy
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((ts, idx) => {
                  if (ts.isBreak) {
                    if (ts.period === 'lunch') {
                      return (
                        <tr key={`break-${idx}`} className="bg-slate-100/90 text-slate-600 font-bold border-y border-slate-300">
                          <td colSpan={8} className="py-2 px-4 text-center text-[11px] tracking-wide bg-amber-50/70">
                            <span className="mr-1.5">🍱</span>
                            <span>{ts.name.toUpperCase()} ({ts.time}) — {ts.note}</span>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={`break-${idx}`} className="bg-slate-100/80 text-slate-500 font-semibold border-y border-slate-200">
                        <td colSpan={7} className="py-1.5 px-4 text-center text-[11px] tracking-wide">
                          <span className="mr-1.5">☕</span>
                          <span>{ts.name.toUpperCase()} ({ts.time}) — {ts.note}</span>
                        </td>
                      </tr>
                    );
                  }

                  const periodNum = ts.period as number;
                  const isMorning = periodNum <= 4;
                  const isFirstOfSession = periodNum === 1 || periodNum === 5;

                  return (
                    <tr
                      key={`period-${periodNum}`}
                      className={`border-b border-slate-200 ${
                        periodNum % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'
                      }`}
                    >
                      {/* Buổi (gộp 5 dòng: 4 tiết + 1 hàng giải lao giữa buổi) */}
                      {isFirstOfSession && (
                        <td
                          rowSpan={5}
                          className={`p-2 border-r border-slate-300 font-black text-xs uppercase tracking-widest ${
                            isMorning ? 'bg-blue-50/80 text-blue-900' : 'bg-amber-50/80 text-amber-900'
                          }`}
                        >
                          {ts.session}
                        </td>
                      )}

                      <td className="p-2 border-r border-slate-300 font-black text-slate-800 bg-slate-100/50">
                        Tiết {periodNum}
                      </td>

                      <td className="p-2 border-r border-slate-300 font-mono text-[11px] text-slate-600 bg-slate-50">
                        {ts.time}
                      </td>

                      {DAYS_CONFIG.map(day => {
                        const matchingRows = currentPlan.scheduleRows.filter(
                          r => r.dayId === day.id && r.period === periodNum
                        );

                        return (
                          <td key={day.id} className="p-2 border-r border-slate-300 last:border-r-0">
                            {matchingRows.length > 0 ? (
                              <div className="space-y-1">
                                {matchingRows.map((mRow, mIdx) => {
                                  const subStyle = SUBJECT_COLORS[mRow.subjectCode] || {
                                    bg: "bg-indigo-100",
                                    border: "border-indigo-300",
                                    text: "text-indigo-900"
                                  };

                                  return (
                                    <div
                                      key={mIdx}
                                      className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center shadow-xs transition ${
                                        mRow.isConflict
                                          ? 'bg-rose-100 border-rose-400 text-rose-900 animate-pulse font-bold'
                                          : `${subStyle.bg} ${subStyle.border} ${subStyle.text}`
                                      }`}
                                    >
                                      <div className="font-black text-sm text-blue-900 flex items-center gap-1">
                                        <span>🏫</span>
                                        <span>Lớp {mRow.classId}</span>
                                      </div>
                                      <div className="text-[11px] font-extrabold tracking-tight mt-0.5">
                                        {PRINT_SUBJECT_NAMES[mRow.subjectCode] || mRow.subjectName}
                                      </div>
                                      {mRow.isConflict && (
                                        <div className="text-[9px] text-rose-700 font-black uppercase mt-0.5">
                                          ⚠️ Trùng tiết!
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className="text-slate-300 italic text-xs">-</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* TRÌNH BÀY DẠNG 2: BẢNG LỊCH BÁO GIẢNG CHI TIẾT THEO TIẾT PHÂN PHỐI CHƯƠNG TRÌNH */
          <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-inner">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-900 text-white font-bold text-xs uppercase tracking-wider text-center">
                  <th className="p-2.5 border-r border-indigo-700 w-12">STT</th>
                  <th className="p-2.5 border-r border-indigo-700 w-24">Thứ / Ngày</th>
                  <th className="p-2.5 border-r border-indigo-700 w-16">Buổi</th>
                  <th className="p-2.5 border-r border-indigo-700 w-16">Tiết</th>
                  <th className="p-2.5 border-r border-indigo-700 w-24">Thời gian</th>
                  <th className="p-2.5 border-r border-indigo-700 w-24">Lớp dạy</th>
                  <th className="p-2.5 border-r border-indigo-700 w-36">Môn học</th>
                  <th className="p-2.5 border-r border-indigo-700 min-w-[200px] text-left px-3">Tên Bài Dạy / Tiết Theo PPCT</th>
                  <th className="p-2.5 w-32">Ghi Chú</th>
                </tr>
              </thead>
              <tbody>
                {currentPlan.scheduleRows.length > 0 ? (
                  currentPlan.scheduleRows.map((row, idx) => {
                    const subStyle = SUBJECT_COLORS[row.subjectCode] || {
                      bg: "bg-slate-100",
                      text: "text-slate-800",
                      border: "border-slate-300"
                    };

                    return (
                      <tr
                        key={idx}
                        className={`border-b border-slate-200 transition-colors ${
                          row.isConflict
                            ? 'bg-rose-100 text-rose-900 font-bold'
                            : idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-slate-50/70'
                        }`}
                      >
                        <td className="p-2 text-center border-r border-slate-300 font-semibold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="p-2 text-center border-r border-slate-300 font-black text-indigo-900">
                          {row.dayName}
                        </td>
                        <td className="p-2 text-center border-r border-slate-300 font-bold text-slate-700">
                          {row.session}
                        </td>
                        <td className="p-2 text-center border-r border-slate-300 font-black text-slate-900">
                          Tiết {row.period}
                        </td>
                        <td className="p-2 text-center border-r border-slate-300 font-mono text-[11px] text-slate-600">
                          {row.time}
                        </td>
                        <td className="p-2 text-center border-r border-slate-300 font-black text-sm text-blue-700">
                          Lớp {row.classId}
                        </td>
                        <td className="p-2 border-r border-slate-300 text-center">
                          <span className={`px-2 py-0.5 rounded-lg border font-bold text-[11px] inline-block ${subStyle.bg} ${subStyle.border} ${subStyle.text}`}>
                            {PRINT_SUBJECT_NAMES[row.subjectCode] || row.subjectName}
                          </span>
                        </td>
                        <td className="p-2 border-r border-slate-300 text-left px-3 text-slate-700 font-medium">
                          {row.lessonName}
                        </td>
                        <td className="p-2 text-center text-[11px] text-slate-600">
                          {row.isConflict ? (
                            <span className="text-rose-600 font-black">⚠️ Trùng tiết!</span>
                          ) : (
                            row.note || "Đúng tiến độ"
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                      Giáo viên này chưa có tiết dạy nào được xếp trong tuần.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* CHỮ KÝ PHÊ DUYỆT CHÂN TRANG */}
        <div className="pt-6 pb-2 grid grid-cols-2 text-center text-xs sm:text-sm font-semibold text-slate-800 gap-6">
          <div className="space-y-16">
            <div>
              <div className="font-bold uppercase text-slate-900">BAN GIÁM HIỆU / TỔ TRƯỞNG CHUYÊN MÔN</div>
              <div className="text-[11px] text-slate-500 italic">(Duyệt và ký tên)</div>
            </div>
            <div className="font-black text-slate-900 text-sm">{SCHOOL_CONFIG.principal}</div>
          </div>

          <div className="space-y-16">
            <div>
              <div className="font-bold uppercase text-slate-900">GIÁO VIÊN BÁO GIẢNG</div>
              <div className="text-[11px] text-slate-500 italic">(Ký và ghi rõ họ tên)</div>
            </div>
            <div className="font-black text-slate-900 text-sm">{currentPlan.teacherName}</div>
          </div>
        </div>

      </div>

    </div>
  );
};
