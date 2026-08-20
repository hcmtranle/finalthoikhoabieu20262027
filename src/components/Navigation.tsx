import React from 'react';

export type TabView = 'class' | 'teacher' | 'master' | 'audit' | 'data';

interface NavigationProps {
  currentView: TabView;
  onViewChange: (view: TabView) => void;
  isAdmin: boolean;
  onPrint: () => void;
  onExportExcel: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onViewChange,
  isAdmin,
  onPrint,
  onExportExcel
}) => {
  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between overflow-x-auto py-2 gap-2">
          
          {/* Main Navigation Tabs */}
          <div className="flex space-x-1 sm:space-x-2 flex-shrink-0">
            <button
              onClick={() => onViewChange('class')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
                currentView === 'class'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <span className="text-base">📚</span>
              <span>Xem Theo Lớp</span>
            </button>

            <button
              onClick={() => onViewChange('teacher')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
                currentView === 'teacher'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <span className="text-base">👩‍🏫</span>
              <span>Xem Theo Giáo Viên & Lịch Báo Giảng</span>
            </button>

            <button
              onClick={() => onViewChange('master')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
                currentView === 'master'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <span className="text-base">📊</span>
              <span>Ma Trận Toàn Trường</span>
            </button>

            <button
              onClick={() => onViewChange('audit')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
                currentView === 'audit'
                  ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-600 shadow-sm'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
              }`}
            >
              <span className="text-base">🛡️</span>
              <span>Kiểm Định Quy Tắc (16 Tiêu Chí)</span>
            </button>

            <button
              onClick={() => onViewChange('data')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
                currentView === 'data'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <span className="text-base">📋</span>
              <span>Phân Công 57 GV</span>
            </button>
          </div>

          {/* Action Utilities (Print & Export) */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={onPrint}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              title="In hoặc lưu file PDF theo khổ giấy A4 Ngang chuẩn"
            >
              <span>🖨️</span>
              <span>In A4 Ngang</span>
            </button>

            <button
              onClick={onExportExcel}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              title="Xuất dữ liệu đang xem ra file Excel (.xlsx)"
            >
              <span>📥</span>
              <span>Xuất Excel</span>
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
};
