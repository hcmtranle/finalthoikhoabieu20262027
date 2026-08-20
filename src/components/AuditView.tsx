import React from 'react';
import { FullSchedule } from '../types/tkb';
import { auditScheduleRules } from '../utils/solver';

interface AuditViewProps {
  schedule: FullSchedule;
}

export const AuditView: React.FC<AuditViewProps> = ({ schedule }) => {
  const auditResult = auditScheduleRules(schedule);

  return (
    <div className="space-y-6">
      
      {/* Header Audit Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span>🛡️</span>
              <span>Hệ Thống Kiểm Định Quy Tắc Sư Phạm (Rule Audit Engine)</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Đối chiếu toàn bộ 1.100 tiết học với 16 ràng buộc sư phạm & quy định chuyên môn Bộ GD&ĐT
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-emerald-50 border-2 border-emerald-400 rounded-2xl text-center">
              <div className="text-2xl font-black text-emerald-700">{auditResult.percent}%</div>
              <div className="text-[10px] font-bold text-emerald-600 uppercase">Điểm Tuân Thủ</div>
            </div>
            <div className="px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-2xl text-center">
              <div className="text-2xl font-black text-blue-700">{auditResult.score}/{auditResult.total}</div>
              <div className="text-[10px] font-bold text-blue-600 uppercase">Quy Tắc Đạt</div>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách các quy tắc */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {auditResult.rules.map(rule => (
          <div
            key={rule.id}
            className={`p-5 rounded-2xl border transition-all ${
              rule.passed
                ? 'bg-white border-emerald-200 hover:border-emerald-400 shadow-xs'
                : 'bg-rose-50 border-rose-300 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                  rule.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {rule.passed ? "✓" : "✗"}
                </span>
                <div className="font-black text-sm text-slate-900">
                  {rule.name}
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                rule.passed
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : 'bg-rose-50 text-rose-700 border-rose-300'
              }`}>
                {rule.category}
              </span>
            </div>

            <p className="text-xs text-slate-600 font-medium pl-9">
              {rule.details}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
};
