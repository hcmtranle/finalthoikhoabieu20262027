import React, { useState } from 'react';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SCHOOL_CONFIG, SUBJECT_COLORS, TIME_SLOTS } from '../data/tkbConfig';
import { FullSchedule } from '../types/tkb';
import { generateClassTemplateExcel } from '../utils/excelHelper';
import { exportClassTimetableToPdf, triggerDirectPrint } from '../utils/pdfExportHelper';

interface ClassViewProps {
  schedule: FullSchedule;
  selectedClass: string;
  onSelectClass: (classId: string) => void;
  isAdmin: boolean;
  onOpenUploadModal: (classId: string) => void;
  onEditCell: (classId: string, dayId: string, period: number) => void;
}

export const ClassView: React.FC<ClassViewProps> = ({
  schedule,
  selectedClass,
  onSelectClass,
  isAdmin,
  onOpenUploadModal,
  onEditCell
}) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [quickEditEnabled, setQuickEditEnabled] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const cInfo = CLASSES_CONFIG[selectedClass];
  const classSchedule = schedule[selectedClass] || {};

  // Lọc danh sách lớp theo khối
  const filteredClasses = Object.keys(CLASSES_CONFIG).filter(cId => {
    if (selectedGrade === 'all') return true;
    return CLASSES_CONFIG[cId].grade.toString() === selectedGrade;
  });

  // Đếm tổng số tiết học thực tế trong tuần của lớp
  let totalAssignedPeriods = 0;
  for (const day of DAYS_CONFIG) {
    for (let p = 1; p <= 8; p++) {
      if (classSchedule[day.id]?.[p.toString()]?.subject) {
        totalAssignedPeriods++;
      }
    }
  }

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportClassTimetableToPdf('classTimetablePrintArea', selectedClass);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const renderSubjectContent = (subCode: string) => {
    if (subCode === 'HĐTN(CC)') {
      return (
        <div className="flex flex-col items-center justify-center leading-tight">
          <span className="font-extrabold text-xs sm:text-sm">HĐTN</span>
          <span className="text-[11px] font-bold text-red-800">(Chào cờ)</span>
        </div>
      );
    }
    if (subCode === 'HĐTN(CĐ)') {
      return (
        <div className="flex flex-col items-center justify-center leading-tight">
          <span className="font-extrabold text-xs sm:text-sm">HĐTN</span>
          <span className="text-[11px] font-bold text-rose-800">(Chủ đề)</span>
        </div>
      );
    }
    if (subCode === 'HĐTN(SHL)') {
      return (
        <div className="flex flex-col items-center justify-center leading-tight">
          <span className="font-extrabold text-xs sm:text-sm">HĐTN</span>
          <span className="text-[11px] font-bold text-purple-800">(SHL)</span>
        </div>
      );
    }
    return (
      <span className="font-extrabold text-xs sm:text-sm tracking-tight leading-tight">
        {PRINT_SUBJECT_NAMES[subCode] || subCode}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Control & Filter Bar (No Print) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 no-print">
        
        {/* Hàng 1: Chọn khối và chọn lớp */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Grade filter buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Khối Lớp:</span>
            <button
              onClick={() => setSelectedGrade('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedGrade === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tất cả (29 lớp)
            </button>
            {[1, 2, 3, 4, 5].map(g => (
              <button
                key={g}
                onClick={() => {
                  setSelectedGrade(g.toString());
                  // Chọn lớp đầu tiên của khối đó nếu lớp hiện tại không thuộc khối
                  if (CLASSES_CONFIG[selectedClass]?.grade !== g) {
                    const firstInGrade = Object.keys(CLASSES_CONFIG).find(c => CLASSES_CONFIG[c].grade === g);
                    if (firstInGrade) onSelectClass(firstInGrade);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedGrade === g.toString()
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Khối {g} ({g === 5 ? '5 lớp' : '6 lớp'})
              </button>
            ))}
          </div>

          {/* Class Select dropdown / quick pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Chọn Lớp:</label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {filteredClasses.map(cId => (
                <button
                  key={cId}
                  onClick={() => onSelectClass(cId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                    selectedClass === cId
                      ? 'bg-indigo-700 text-white shadow-md ring-2 ring-indigo-400'
                      : 'bg-slate-100 text-slate-800 hover:bg-indigo-100 hover:text-indigo-900'
                  }`}
                >
                  Lớp {cId}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Hàng 2: Toolbar dành cho In / PDF / Excel & Admin */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-semibold text-slate-600">Đang xem:</span>
            <span className="px-2.5 py-1 bg-indigo-100 text-indigo-900 font-black rounded-lg">
              LỚP {selectedClass} (Khối {cInfo?.grade})
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-700">GVCN: <strong>{cInfo?.gvcnName}</strong> ({cInfo?.gvcnShort})</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-700">Tổng: <strong>{totalAssignedPeriods} tiết/tuần</strong></span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            
            {/* Lệnh In A4 Ngang */}
            <button
              onClick={triggerDirectPrint}
              className="px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              title="In trực tiếp Thời khóa biểu Lớp (Khổ ngang A4 chuẩn 1 mặt giấy)"
            >
              <span>🖨️</span>
              <span>In A4 Ngang</span>
            </button>

            {/* Xuất file PDF A4 Ngang */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              title="Xuất file PDF Thời khóa biểu (Khổ ngang A4 trên 1 mặt giấy duy nhất)"
            >
              <span>{isExportingPdf ? "⏳" : "📄"}</span>
              <span>{isExportingPdf ? "Đang xuất PDF..." : "Xuất PDF (A4 Ngang)"}</span>
            </button>

            {/* Tải file mẫu Excel */}
            <button
              onClick={() => generateClassTemplateExcel(selectedClass)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-300"
              title="Tải file mẫu Excel (.xlsx) chuẩn cấu trúc của Lớp này để chỉnh sửa"
            >
              <span>📥</span>
              <span>Tải File Mẫu Excel Lớp {selectedClass}</span>
            </button>

            {/* Upload TKB lớp (Admin only) */}
            {isAdmin && (
              <>
                <button
                  onClick={() => onOpenUploadModal(selectedClass)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  title="Tải lên file Excel TKB cho Lớp này để cập nhật trực tiếp"
                >
                  <span>📤</span>
                  <span>Upload TKB Lớp {selectedClass}</span>
                </button>

                <button
                  onClick={() => setQuickEditEnabled(!quickEditEnabled)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                    quickEditEnabled
                      ? 'bg-amber-500 text-white ring-2 ring-amber-300 animate-pulse'
                      : 'bg-slate-800 text-white hover:bg-slate-700'
                  }`}
                  title="Bật/tắt chế độ nhấp vào ô bất kỳ để chỉnh sửa nhanh môn học hoặc giáo viên"
                >
                  <span>✏️</span>
                  <span>{quickEditEnabled ? "Đang Bật Sửa Nhanh (Click ô để sửa)" : "Bật Sửa Nhanh Từng Tiết"}</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* 2. Class Timetable Container (In Chuẩn A4 Landscape) */}
      <div id="classTimetablePrintArea" className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Header Hành chính Tiểu học (Hiển thị đẹp cả trên web và bản in) */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-slate-200 pb-4 gap-4">
          <div className="text-left space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {SCHOOL_CONFIG.district}
            </div>
            <div className="text-base sm:text-lg font-black text-slate-900 uppercase">
              {SCHOOL_CONFIG.name}
            </div>
            <div className="text-xs text-slate-600">
              Quy mô: 29 Lớp học • 57 Cán bộ - Giáo viên
            </div>
          </div>

          <div className="text-center sm:text-right space-y-1">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="text-xs font-semibold text-slate-700">
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div className="text-[11px] text-slate-500 italic">
              Đông Hưng Thuận, Năm học {SCHOOL_CONFIG.year}
            </div>
          </div>
        </div>

        {/* Tiêu đề chính của Thời khóa biểu lớp */}
        <div className="text-center py-2 space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 tracking-tight uppercase flex items-center justify-center gap-2">
            <span>🏫</span>
            <span>THỜI KHÓA BIỂU — LỚP {selectedClass}</span>
          </h2>
          <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center justify-center gap-3">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">Khối {cInfo?.grade}</span>
            <span>•</span>
            <span>Giáo viên chủ nhiệm: <strong className="text-slate-900">{cInfo?.gvcnName}</strong> ({cInfo?.gvcnShort})</span>
            <span>•</span>
            <span>Tổng số: <strong className="text-indigo-700">{totalAssignedPeriods} tiết / tuần</strong></span>
          </div>
        </div>

        {/* Hướng dẫn khi bật chế độ sửa nhanh */}
        {quickEditEnabled && isAdmin && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 font-medium flex items-center justify-between no-print">
            <div className="flex items-center gap-2">
              <span className="text-base">💡</span>
              <span><strong>Chế độ Sửa Nhanh đang bật:</strong> Thầy/Cô chỉ cần click chuột trực tiếp vào bất kỳ ô tiết học nào dưới đây để đổi môn học hoặc giáo viên phụ trách.</span>
            </div>
            <button
              onClick={() => setQuickEditEnabled(false)}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition"
            >
              Tắt
            </button>
          </div>
        )}

        {/* BẢNG THỜI KHÓA BIỂU CHÍNH */}
        <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-inner">
          <table className="w-full text-xs text-center border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-900 text-white font-bold text-xs uppercase tracking-wider">
                <th className="p-2.5 border-r border-indigo-700 w-16">Buổi</th>
                <th className="p-2.5 border-r border-indigo-700 w-16">Tiết</th>
                <th className="p-2.5 border-r border-indigo-700 w-24">Thời gian</th>
                {DAYS_CONFIG.map(day => (
                  <th key={day.id} className="p-2.5 border-r border-indigo-700 last:border-r-0 min-w-[150px]">
                    <div className="font-black text-sm text-yellow-300">{day.name}</div>
                    <div className="text-[10px] font-medium text-blue-200">{day.fullName}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((ts, idx) => {
                // Hàng nghỉ giải lao sáng hoặc chiều
                if (ts.isBreak) {
                  // Nghỉ trưa ở giữa sáng và chiều: chiếm trọn 8 cột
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

                  // Ra chơi sáng hoặc ra chơi chiều: nằm bên trong buổi (chiếm 7 cột còn lại vì cột Buổi đã có rowSpan=5)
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
                    className={`border-b border-slate-200 transition-colors ${
                      periodNum % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'
                    }`}
                  >
                    {/* Buổi (gộp 5 dòng: 4 tiết học + 1 hàng giải lao giữa buổi) */}
                    {isFirstOfSession && (
                      <td
                        rowSpan={5}
                        className={`p-2 border-r border-slate-300 font-black text-xs uppercase tracking-widest writing-mode-vertical ${
                          isMorning ? 'bg-blue-50/80 text-blue-900' : 'bg-amber-50/80 text-amber-900'
                        }`}
                      >
                        <div className="flex items-center justify-center h-full">
                          <span>{ts.session}</span>
                        </div>
                      </td>
                    )}

                    {/* Tiết */}
                    <td className="p-2 border-r border-slate-300 font-black text-slate-800 bg-slate-100/50">
                      Tiết {periodNum}
                    </td>

                    {/* Thời gian */}
                    <td className="p-2 border-r border-slate-300 font-mono text-[11px] text-slate-600 bg-slate-50">
                      {ts.time}
                    </td>

                    {/* Các cột Thứ 2 -> Thứ 6 */}
                    {DAYS_CONFIG.map(day => {
                      const slot = classSchedule[day.id]?.[periodNum.toString()];
                      const subCode = slot?.subject || "";
                      const subStyle = SUBJECT_COLORS[subCode] || {
                        bg: "bg-slate-100",
                        border: "border-slate-300",
                        text: "text-slate-700",
                        name: subCode,
                        icon: "📝"
                      };

                      return (
                        <td
                          key={day.id}
                          onClick={() => {
                            if (quickEditEnabled && isAdmin) {
                              onEditCell(selectedClass, day.id, periodNum);
                            }
                          }}
                          className={`p-2 border-r border-slate-300 last:border-r-0 relative transition-all ${
                            quickEditEnabled && isAdmin
                              ? 'cursor-pointer hover:ring-2 hover:ring-blue-500 hover:scale-[1.02] hover:z-10'
                              : ''
                          }`}
                        >
                          {slot && slot.subject ? (
                            <div
                              className={`p-2 sm:p-2.5 rounded-xl border flex items-center justify-center text-center shadow-xs transition relative min-h-[46px] ${subStyle.bg} ${subStyle.border} ${subStyle.text}`}
                            >
                              <div className="flex items-center justify-center gap-1.5 w-full">
                                <span className="text-base sm:text-lg flex-shrink-0">{subStyle.icon || "📚"}</span>
                                {renderSubjectContent(subCode)}
                              </div>

                              {slot.isCustom && (
                                <span
                                  title="Đã chỉnh sửa thủ công"
                                  className="absolute top-1 right-1 text-[10px] text-amber-700 bg-amber-200/90 rounded-full w-4 h-4 flex items-center justify-center"
                                >
                                  ✏️
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-slate-300 italic text-xs py-3">
                              -
                            </div>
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

        {/* CHỮ KÝ PHÊ DUYỆT CHÂN TRANG (CHUẨN BẢN IN A4) */}
        <div className="pt-6 pb-2 grid grid-cols-2 text-center text-xs sm:text-sm font-semibold text-slate-800 gap-6">
          <div className="space-y-16">
            <div>
              <div className="font-bold uppercase text-slate-900">HIỆU TRƯỞNG PHÊ DUYỆT</div>
              <div className="text-[11px] text-slate-500 italic">(Ký và đóng dấu)</div>
            </div>
            <div className="font-black text-slate-900 text-sm">{SCHOOL_CONFIG.principal}</div>
          </div>

          <div className="space-y-16">
            <div>
              <div className="font-bold uppercase text-slate-900">GIÁO VIÊN CHỦ NHIỆM</div>
              <div className="text-[11px] text-slate-500 italic">(Ký và ghi rõ họ tên)</div>
            </div>
            <div className="font-black text-slate-900 text-sm">{cInfo?.gvcnName || "Trần Thị Diễm Linh"}</div>
          </div>
        </div>

      </div>

      {/* 3. Bảng chú giải mã màu & biểu tượng nhận diện (Hoàn toàn nằm ngoài vùng in - No Print) */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 no-print">
        <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
          <span>🎨</span>
          <span>Bảng Mã Màu & Biểu Tượng Nhận Diện Môn Học Chuẩn</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-1">
          {Object.entries(SUBJECT_COLORS).map(([code, item]) => (
            <div
              key={code}
              className={`p-2 rounded-xl border flex items-center gap-2 ${item.bg} ${item.border} ${item.text}`}
            >
              <span className="text-lg">{item.icon || "📖"}</span>
              <div className="min-w-0">
                <div className="font-bold text-xs truncate">{item.name}</div>
                <div className="text-[10px] opacity-75 font-mono">[{code}]</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
