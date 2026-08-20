import React from 'react';
import { SyncReport } from '../types/tkb';

interface SyncReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: SyncReport | null;
  onViewTeacherPlan: () => void;
}

export const SyncReportModal: React.FC<SyncReportModalProps> = ({
  isOpen,
  onClose,
  report,
  onViewTeacherPlan
}) => {
  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 sm:p-7 space-y-5 animate-scale-up">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-xl font-bold">
              🔄
            </span>
            <div>
              <h3 className="font-black text-slate-900 text-base sm:text-lg">
                Đồng Bộ Lịch Báo Giảng Giáo Viên Bộ Môn
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                Thời gian thực hiện: {report.timestamp}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-2xl font-bold p-1 leading-none"
          >
            &times;
          </button>
        </div>

        {/* Thống kê nhanh */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl">
            <div className="text-xl font-black text-blue-900">{report.totalClasses}</div>
            <div className="text-[11px] font-bold text-blue-700 uppercase">Lớp Học</div>
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl">
            <div className="text-xl font-black text-indigo-900">{report.totalTeachers}</div>
            <div className="text-[11px] font-bold text-indigo-700 uppercase">Giáo Viên</div>
          </div>
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl">
            <div className="text-xl font-black text-purple-900">{report.totalPeriods}</div>
            <div className="text-[11px] font-bold text-purple-700 uppercase">Tổng Tiết Dạy</div>
          </div>
          <div className={`p-3 rounded-2xl border ${
            report.conflictsCount === 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}>
            <div className="text-xl font-black">{report.conflictsCount}</div>
            <div className="text-[11px] font-bold uppercase">Trùng Tiết GV</div>
          </div>
        </div>

        {/* Trạng thái thông điệp */}
        <div className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium flex items-start gap-3 ${
          report.conflictsCount === 0
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : 'bg-amber-50 border-amber-300 text-amber-900'
        }`}>
          <span className="text-xl">{report.conflictsCount === 0 ? '🎉' : '⚠️'}</span>
          <div>
            <div className="font-bold mb-0.5">
              {report.conflictsCount === 0 ? "Đồng bộ thành công 100%!" : "Cảnh báo xung đột thời khóa biểu:"}
            </div>
            <div>{report.message}</div>
          </div>
        </div>

        {/* Chi tiết xung đột nếu có */}
        {report.conflictsCount > 0 && (
          <div className="space-y-2">
            <div className="font-bold text-xs text-rose-800 uppercase tracking-wider">
              Danh sách chi tiết các tiết bị trùng giáo viên:
            </div>
            <div className="max-h-40 overflow-y-auto rounded-xl border border-rose-200 p-2 space-y-1.5 bg-rose-50/50 text-xs">
              {report.conflictDetails.map((item, idx) => (
                <div key={idx} className="p-2 bg-white rounded-lg border border-rose-200 text-rose-900 font-medium flex items-center justify-between">
                  <div>
                    <strong>{item.teacherName}</strong> ({item.dayId}, Tiết {item.period})
                  </div>
                  <div className="text-rose-700 font-bold">
                    Dạy cùng lúc tại các lớp: {item.classes.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewTeacherPlan();
            }}
            className="px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold shadow-md transition flex items-center gap-1.5"
          >
            <span>👩‍🏫</span>
            <span>Xem Bảng Lịch Báo Giảng Chi Tiết</span>
          </button>
        </div>

      </div>
    </div>
  );
};
