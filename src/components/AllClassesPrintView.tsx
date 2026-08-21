import React from 'react';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SUBJECT_COLORS, TIME_SLOTS } from '../data/tkbConfig';
import { FullSchedule } from '../types/tkb';
import { AdminReportHeader } from './AdminReportHeader';

interface AllClassesPrintViewProps {
  schedule: FullSchedule;
}

export const AllClassesPrintView: React.FC<AllClassesPrintViewProps> = ({ schedule }) => {
  const renderSubjectContent = (subCode: string) => {
    if (!subCode) return null;
    if (subCode === 'HĐTN(CC)') {
      return (
        <div className="flex flex-col items-center">
          <span className="font-black text-red-700 text-sm tracking-tight">CHÀO CỜ</span>
          <span className="text-[10px] text-red-600 font-bold uppercase">(Toán trường)</span>
        </div>
      );
    }
    return (
      <span className="font-extrabold text-xs sm:text-sm tracking-tight leading-tight whitespace-pre-line text-center block">
        {PRINT_SUBJECT_NAMES[subCode] || subCode}
      </span>
    );
  };

  return (
    <div id="allClassesPrintArea" className="hidden">
      {Object.keys(CLASSES_CONFIG).map((classId, index) => {
        const cInfo = CLASSES_CONFIG[classId];
        const classSchedule = schedule[classId] || {};

        let totalAssignedPeriods = 0;
        DAYS_CONFIG.forEach(day => {
          if (classSchedule[day.id]) {
            TIME_SLOTS.forEach(slot => {
              if (!slot.isBreak && classSchedule[day.id][slot.period]) {
                totalAssignedPeriods++;
              }
            });
          }
        });

        return (
          <div key={classId} style={{ pageBreakAfter: 'always', pageBreakInside: 'avoid', breakAfter: 'page' }} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <AdminReportHeader subTitle={`Khối ${cInfo?.grade} • Quy mô: 29 Lớp học • 57 Cán bộ - Giáo viên`} />
            
            <div className="text-center py-2 space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-indigo-950 tracking-tight uppercase flex items-center justify-center gap-2">
                <span>🏫</span>
                <span>THỜI KHÓA BIỂU — LỚP {classId}</span>
              </h2>
              <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center justify-center gap-3">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">Khối {cInfo?.grade}</span>
                <span>•</span>
                <span>Giáo viên chủ nhiệm: <strong className="text-slate-900">{cInfo?.gvcnName}</strong> ({cInfo?.gvcnShort})</span>
                <span>•</span>
                <span>Tổng số: <strong className="text-indigo-700">{totalAssignedPeriods} tiết / tuần</strong></span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-sm bg-white">
              <table className="w-full text-sm text-center border-collapse">
                <thead>
                  <tr className="bg-gradient-to-b from-slate-100 to-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider">
                    <th className="p-3 border-b border-slate-300 border-r w-20">Buổi</th>
                    <th className="p-3 border-b border-slate-300 border-r w-20">Tiết</th>
                    <th className="p-3 border-b border-slate-300 border-r w-32">Thời gian</th>
                    {DAYS_CONFIG.map(day => (
                      <th key={day.id} className="p-3 border-b border-slate-300 border-r last:border-r-0 min-w-[120px]">
                        {day.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-slate-700">
                  {/* Buổi Sáng */}
                  {TIME_SLOTS.filter(s => s.session === 'SÁNG' || s.session === 'Ra chơi' && s.period === 'break_am').map((timeSlot, idx, arr) => {
                    if (timeSlot.isBreak) {
                      return (
                        <tr key={timeSlot.period} className="bg-slate-50/80 italic font-medium text-slate-500 text-xs">
                          <td className="p-2 border-t border-b border-r border-slate-300">{timeSlot.name}</td>
                          <td className="p-2 border-t border-b border-slate-300" colSpan={DAYS_CONFIG.length + 1}>
                            {timeSlot.timeFull} — {timeSlot.note}
                          </td>
                        </tr>
                      );
                    }
                    const periodNum = timeSlot.period as number;
                    return (
                      <tr key={periodNum} className="hover:bg-slate-50 transition-colors">
                        {idx === 0 && (
                          <td rowSpan={arr.length} className="p-2 font-bold uppercase tracking-widest text-blue-700 bg-blue-50/50 border-r border-slate-300 align-middle">
                            <div className="writing-mode-vertical mx-auto" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>SÁNG</div>
                          </td>
                        )}
                        <td className="p-2 font-bold text-slate-500 border-r border-slate-300 border-t border-slate-200">
                          {periodNum}
                        </td>
                        <td className="p-2 text-xs font-medium text-slate-400 border-r border-slate-300 border-t border-slate-200 whitespace-nowrap">
                          {timeSlot.time}
                        </td>
                        {DAYS_CONFIG.map(day => {
                          const slot = classSchedule[day.id]?.[periodNum];
                          const subjectConfig = slot ? SUBJECT_COLORS[slot.subject] : null;
                          return (
                            <td
                              key={day.id}
                              className={`p-2 border-r border-slate-300 border-t border-slate-200 last:border-r-0 relative transition-all`}
                            >
                              {slot && slot.subject ? (
                                <div className="flex flex-col items-center justify-center h-full min-h-[3.5rem] w-full rounded-lg">
                                  {renderSubjectContent(slot.subject)}
                                  {slot.teacher_name && (
                                    <span className="text-[10px] mt-1 font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                      {slot.teacher_name}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-300 text-xs">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}

                  {/* Nghỉ Trưa */}
                  <tr className="bg-emerald-50/50 font-bold text-emerald-700 text-xs">
                    <td className="p-2 border-y border-r border-slate-300 uppercase tracking-widest" colSpan={3}>Nghỉ trưa</td>
                    <td className="p-2 border-y border-slate-300" colSpan={DAYS_CONFIG.length}>
                      10:50 - 13:30 — Bán trú & Nghỉ ngơi
                    </td>
                  </tr>

                  {/* Buổi Chiều */}
                  {TIME_SLOTS.filter(s => s.session === 'CHIỀU' || s.session === 'Ra chơi' && s.period === 'break_pm').map((timeSlot, idx, arr) => {
                    if (timeSlot.isBreak) {
                      return (
                        <tr key={timeSlot.period} className="bg-slate-50/80 italic font-medium text-slate-500 text-xs">
                          <td className="p-2 border-t border-b border-r border-slate-300">{timeSlot.name}</td>
                          <td className="p-2 border-t border-b border-slate-300" colSpan={DAYS_CONFIG.length + 1}>
                            {timeSlot.timeFull} — {timeSlot.note}
                          </td>
                        </tr>
                      );
                    }
                    const periodNum = timeSlot.period as number;
                    return (
                      <tr key={periodNum} className="hover:bg-slate-50 transition-colors">
                        {idx === 0 && (
                          <td rowSpan={arr.length} className="p-2 font-bold uppercase tracking-widest text-amber-700 bg-amber-50/50 border-r border-slate-300 align-middle">
                            <div className="writing-mode-vertical mx-auto" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>CHIỀU</div>
                          </td>
                        )}
                        <td className="p-2 font-bold text-slate-500 border-r border-slate-300 border-t border-slate-200">
                          {periodNum}
                        </td>
                        <td className="p-2 text-xs font-medium text-slate-400 border-r border-slate-300 border-t border-slate-200 whitespace-nowrap">
                          {timeSlot.time}
                        </td>
                        {DAYS_CONFIG.map(day => {
                          const slot = classSchedule[day.id]?.[periodNum];
                          const subjectConfig = slot ? SUBJECT_COLORS[slot.subject] : null;
                          return (
                            <td
                              key={day.id}
                              className={`p-2 border-r border-slate-300 border-t border-slate-200 last:border-r-0 relative transition-all`}
                            >
                              {slot && slot.subject ? (
                                <div className="flex flex-col items-center justify-center h-full min-h-[3.5rem] w-full rounded-lg">
                                  {renderSubjectContent(slot.subject)}
                                  {slot.teacher_name && (
                                    <span className="text-[10px] mt-1 font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                      {slot.teacher_name}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-300 text-xs">—</span>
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
            
          </div>
        );
      })}
    </div>
  );
};
