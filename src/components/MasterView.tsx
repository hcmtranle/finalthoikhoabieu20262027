import React, { useState } from 'react';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SCHOOL_CONFIG, SUBJECT_COLORS } from '../data/tkbConfig';
import { FullSchedule } from '../types/tkb';

interface MasterViewProps {
  schedule: FullSchedule;
}

export const MasterView: React.FC<MasterViewProps> = ({ schedule }) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const classList = Object.keys(CLASSES_CONFIG).filter(cId => {
    if (selectedGrade === 'all') return true;
    return CLASSES_CONFIG[cId].grade.toString() === selectedGrade;
  });

  return (
    <div className="space-y-6">
      
      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1">Lọc Khối:</span>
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
              onClick={() => setSelectedGrade(g.toString())}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedGrade === g.toString()
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Khối {g}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="🔍 Tìm môn hoặc giáo viên..."
            className="px-3.5 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>

      {/* Ma trận tổng thể */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="text-center py-2">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase">
            MA TRẬN THỜI KHÓA BIỂU TOÀN TRƯỜNG (29 LỚP HỌC)
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Tổng hợp toàn bộ 1.100 tiết học của 29 lớp từ Thứ 2 đến Thứ 6 • Năm học {SCHOOL_CONFIG.year}
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-inner">
          <table className="w-full text-xs text-center border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white font-bold uppercase text-[11px]">
                <th className="p-2 border-r border-slate-700 sticky left-0 z-20 bg-slate-900 min-w-[70px]">
                  Lớp
                </th>
                <th className="p-2 border-r border-slate-700 min-w-[120px]">
                  GVCN
                </th>
                {DAYS_CONFIG.map(day => (
                  <th key={day.id} colSpan={8} className="p-2 border-r border-slate-700 last:border-r-0 bg-indigo-950">
                    <div className="font-black text-yellow-300">{day.name}</div>
                    <div className="text-[10px] text-blue-200 font-normal">8 Tiết (Sáng 1-4 | Chiều 5-8)</div>
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-800 text-slate-300 text-[10px]">
                <th className="p-1 border-r border-slate-700 sticky left-0 z-20 bg-slate-800">-</th>
                <th className="p-1 border-r border-slate-700">-</th>
                {DAYS_CONFIG.map(day => (
                  <React.Fragment key={day.id}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(p => (
                      <th key={p} className="p-1 border-r border-slate-700 w-9 text-center font-mono">
                        T{p}
                      </th>
                    ))}
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {classList.map((cId, idx) => {
                const cInfo = CLASSES_CONFIG[cId];
                const cData = schedule[cId] || {};

                return (
                  <tr key={cId} className={`border-b border-slate-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                    
                    {/* Cột Lớp Sticky */}
                    <td className="p-2 font-black text-blue-900 border-r border-slate-300 sticky left-0 z-10 bg-slate-100 shadow-xs">
                      {cId}
                    </td>

                    {/* Cột GVCN */}
                    <td className="p-2 border-r border-slate-300 text-left font-semibold text-slate-700 truncate max-w-[120px]">
                      {cInfo?.gvcnShort || `GVCN ${cId}`}
                    </td>

                    {/* 5 ngày x 8 tiết */}
                    {DAYS_CONFIG.map(day => (
                      <React.Fragment key={day.id}>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(p => {
                          const slot = cData[day.id]?.[p.toString()];
                          const subCode = slot?.subject || "";
                          const subStyle = SUBJECT_COLORS[subCode] || { bg: "bg-slate-100", text: "text-slate-600" };

                          // Lọc theo search
                          const isMatchSearch = !searchTerm ||
                            subCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (slot?.teacher_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (PRINT_SUBJECT_NAMES[subCode] || '').toLowerCase().includes(searchTerm.toLowerCase());

                          return (
                            <td
                              key={p}
                              className={`p-1 border-r border-slate-200 text-center font-bold text-[10px] ${
                                slot && slot.subject ? subStyle.bg : 'bg-transparent'
                              } ${!isMatchSearch ? 'opacity-20' : ''}`}
                              title={slot ? `${slot.subject} - ${slot.teacher_name}` : ''}
                            >
                              {subCode ? (
                                <span className={`truncate block ${subStyle.text}`}>
                                  {subCode}
                                </span>
                              ) : (
                                <span className="text-slate-200">-</span>
                              )}
                            </td>
                          );
                        })}
                      </React.Fragment>
                    ))}

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
