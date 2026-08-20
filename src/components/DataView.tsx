import React, { useState } from 'react';
import { CLASSES_CONFIG, SCHOOL_CONFIG, TEACHERS_CONFIG } from '../data/tkbConfig';
import { FullSchedule } from '../types/tkb';
import { generateTeacherLessonPlans } from '../utils/solver';

interface DataViewProps {
  schedule: FullSchedule;
}

export const DataView: React.FC<DataViewProps> = ({ schedule }) => {
  const [filterType, setFilterType] = useState<string>('all');
  const teacherPlans = generateTeacherLessonPlans(schedule);

  const teacherList = Object.values(TEACHERS_CONFIG).filter(t => {
    if (filterType === 'all') return true;
    return t.type === filterType;
  });

  return (
    <div className="space-y-6">
      
      {/* Header & Filter */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            Danh Sách 57 Cán Bộ - Giáo Viên & Phân Công Chuyên Môn
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {SCHOOL_CONFIG.name} • Năm học {SCHOOL_CONFIG.year}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'all', label: 'Tất cả (57)' },
            { id: 'specialist', label: 'Bộ môn & TPT (9)' },
            { id: 'partner', label: 'Liên kết (18)' },
            { id: 'gvcn', label: 'Chủ nhiệm (29)' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setFilterType(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterType === item.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bảng danh sách 57 Giáo viên */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="overflow-x-auto rounded-xl border border-slate-300">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white font-bold uppercase text-[11px] text-center">
                <th className="p-2.5 border-r border-slate-700 w-12">STT</th>
                <th className="p-2.5 border-r border-slate-700 w-28">Mã GV</th>
                <th className="p-2.5 border-r border-slate-700 text-left px-3 min-w-[180px]">Họ và Tên Giáo Viên</th>
                <th className="p-2.5 border-r border-slate-700 w-36">Tên Hiển Thị (Rút gọn)</th>
                <th className="p-2.5 border-r border-slate-700 w-28">Phân Loại</th>
                <th className="p-2.5 border-r border-slate-700 w-36">Môn Phụ Trách</th>
                <th className="p-2.5 border-r border-slate-700 text-left px-3 min-w-[200px]">Phân Công Giảng Dạy</th>
                <th className="p-2.5 w-24">Tổng Tiết/Tuần</th>
              </tr>
            </thead>
            <tbody>
              {teacherList.map((teacher, idx) => {
                const plan = teacherPlans[teacher.id];
                const totalP = plan?.totalPeriods || 0;

                return (
                  <tr key={teacher.id} className={`border-b border-slate-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}`}>
                    <td className="p-2.5 text-center font-semibold text-slate-500 border-r border-slate-300">
                      {idx + 1}
                    </td>
                    <td className="p-2.5 text-center font-mono text-[11px] text-slate-600 border-r border-slate-300">
                      {teacher.id}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-left px-3 font-bold text-slate-900">
                      {teacher.name}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-center font-semibold text-indigo-900">
                      {teacher.short}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        teacher.type === 'specialist'
                          ? 'bg-blue-100 text-blue-800'
                          : teacher.type === 'partner'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {teacher.type === 'specialist' ? 'GV Bộ môn' : teacher.type === 'partner' ? 'GV Liên kết' : 'GVCN'}
                      </span>
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-center font-semibold text-slate-700">
                      {teacher.subject}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-left px-3 text-slate-600 font-medium">
                      {teacher.assigned}
                    </td>
                    <td className="p-2.5 text-center font-black text-sm text-indigo-700">
                      {totalP} tiết
                    </td>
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
