import React, { useState } from 'react';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SUBJECT_COLORS, TEACHERS_CONFIG, TIME_SLOTS } from '../data/tkbConfig';
import { DaySchedule, FullSchedule, PeriodSlot } from '../types/tkb';

interface QuickEditCellModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  dayId: string;
  period: number;
  currentSchedule: FullSchedule;
  onSaveCell: (classId: string, dayId: string, period: number, newSlot: PeriodSlot | null) => void;
}

export const QuickEditCellModal: React.FC<QuickEditCellModalProps> = ({
  isOpen,
  onClose,
  classId,
  dayId,
  period,
  currentSchedule,
  onSaveCell
}) => {
  const currentSlot = currentSchedule[classId]?.[dayId]?.[period.toString()];

  const [selectedSubject, setSelectedSubject] = useState<string>(currentSlot?.subject || "TV");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(currentSlot?.teacher_id || "");

  if (!isOpen) return null;

  const cInfo = CLASSES_CONFIG[classId];
  const dayInfo = DAYS_CONFIG.find(d => d.id === dayId);
  const timeSlot = TIME_SLOTS.find(ts => ts.period === period);

// Tự động gợi ý GV khi đổi môn
  const handleSubjectChange = (subCode: string) => {
    setSelectedSubject(subCode);
    if (subCode === "TA" && cInfo?.taTeacher) {
      setSelectedTeacherId(cInfo.taTeacher);
    } else if (subCode === "GDTC" && cInfo?.gdtcTeacher) {
      setSelectedTeacherId(cInfo.gdtcTeacher);
    } else if (subCode === "NT(ÂN)" && cInfo?.anTeacher) {
      setSelectedTeacherId(cInfo.anTeacher);
    } else if (subCode === "TH" && cInfo?.thTeacher) {
      setSelectedTeacherId(cInfo.thTeacher);
    } else if (subCode === "HĐTN(CC)") {
      setSelectedTeacherId("t_tpt_nhi");
    } else if (subCode === "TA(T-K)") {
      if (cInfo?.grade === 1) setSelectedTeacherId("t_tatk_avs");
      else if (cInfo?.grade >= 2) setSelectedTeacherId("t_tatk_1"); 
    } else if (subCode === "TA(BN)") {
      if (cInfo?.grade <= 2) setSelectedTeacherId("t_tabn_1");
      else if (cInfo?.grade <= 4) setSelectedTeacherId("t_tabn_2");
      else setSelectedTeacherId("t_tabn_3");
    } else if (subCode === "CDS") {
      if (cInfo?.grade <= 2) setSelectedTeacherId("t_cds_1");
    } else if (subCode === "CLB Stem") {
      setSelectedTeacherId("t_stem_1");
    } else if (subCode === "CLB KNS") {
      setSelectedTeacherId("t_kns_1");
    } else if (subCode === "CLB Toán TD") {
      setSelectedTeacherId("t_toantuduy_1");
    } else if (subCode === "IC3") {
      setSelectedTeacherId("t_ic3_1");
    } else if (["TV", "Toán", "ĐĐ", "TNXH", "KH", "LSĐL", "HĐTN(CĐ)", "HĐTN(SHL)", "NT(MT)", "CN"].includes(subCode)) {
      setSelectedTeacherId(cInfo?.gvcn || "");
    }
  };

  const handleSave = () => {
    if (!selectedSubject) {
      onSaveCell(classId, dayId, period, null);
    } else {
      const tInfo = TEACHERS_CONFIG[selectedTeacherId];
      onSaveCell(classId, dayId, period, {
        subject: selectedSubject,
        teacher_id: selectedTeacherId,
        teacher_name: tInfo ? tInfo.short : (cInfo?.gvcnShort || "Giáo viên"),
        isCustom: true
      });
    }
    onClose();
  };

  const handleClear = () => {
    onSaveCell(classId, dayId, period, null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-5 animate-scale-up">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-lg font-bold">
              ✏️
            </span>
            <div>
              <h3 className="font-black text-slate-900 text-base">
                Chỉnh Sửa Tiết Học
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                Lớp {classId} • {dayInfo?.name} • Tiết {period} ({timeSlot?.time})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl font-bold p-1"
          >
            &times;
          </button>
        </div>

        {/* Body Form */}
        <div className="space-y-4 text-xs">
          
          {/* Chọn môn học */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              1. Chọn Môn Học:
            </label>
            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto p-1 border border-slate-200 rounded-xl">
              {Object.entries(SUBJECT_COLORS).map(([code, item]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSubjectChange(code)}
                  className={`p-2 rounded-lg border text-left flex items-center gap-2 transition ${
                    selectedSubject === code
                      ? `${item.bg} ${item.border} ${item.text} ring-2 ring-blue-500 font-black shadow-xs`
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-medium'
                  }`}
                >
                  <span className="text-base">{item.icon || "📖"}</span>
                  <div className="min-w-0">
                    <div className="whitespace-pre-line text-left font-bold">{item.name}</div>
                    <div className="text-[10px] opacity-75 font-mono">[{code}]</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chọn giáo viên */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              2. Chọn Giáo Viên Giảng Dạy:
            </label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              {cInfo && (
                <option value={cInfo.gvcn}>
                  ★ GVCN: {cInfo.gvcnShort} — {cInfo.gvcnName}
                </option>
              )}
              {Object.values(TEACHERS_CONFIG)
                .filter(t => t.id !== cInfo?.gvcn)
                .map(t => (
                  <option key={t.id} value={t.id}>
                    {t.short} — {t.name} ({t.subject})
                  </option>
                ))}
            </select>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-bold text-xs transition flex items-center gap-1"
          >
            <span>🗑️</span>
            <span>Xóa Tiết Này</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition flex items-center gap-1"
            >
              <span>💾</span>
              <span>Lưu Thay Đổi</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
