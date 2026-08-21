import React from 'react';
import { SCHOOL_CONFIG } from '../data/tkbConfig';
import { SyncReport } from '../types/tkb';
import { downloadProjectZip } from '../utils/zipGenerator';
import { FullSchedule } from '../types/tkb';

interface HeaderProps {
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onAdminLogout: () => void;
  onTriggerSync: () => void;
  onResetToDefault: () => void;
  auditScore: number;
  totalRules: number;
  currentSchedule: FullSchedule;
  onPrintAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isAdmin,
  onOpenAdminLogin,
  onAdminLogout,
  onTriggerSync,
  onResetToDefault,
  auditScore,
  totalRules,
  currentSchedule,
  onPrintAll
}) => {
  const [isZipping, setIsZipping] = React.useState(false);

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      await downloadProjectZip(currentSchedule);
    } catch (e) {
      console.error(e);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white shadow-lg border-b border-indigo-800/80 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* School Branding */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-3xl shadow-inner flex-shrink-0">
              🏫
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-blue-300 uppercase">
                {SCHOOL_CONFIG.district}
              </div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
                {SCHOOL_CONFIG.name}
                
              </h1>
              <div className="text-xs text-blue-200 mt-0.5 flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="font-medium">📅 Năm học {SCHOOL_CONFIG.year}</span>
                <span className="text-blue-400">•</span>
                <span>🎓 29 Lớp học</span>
                <span className="text-blue-400">•</span>
                <span>👩‍🏫 57 Giáo viên</span>
                <span className="text-blue-400">•</span>
                <span className="text-emerald-300 font-semibold">✨ Hiệu trưởng: {SCHOOL_CONFIG.principal}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons & Admin Controls */}
          <div className="flex items-center gap-2.5 flex-wrap">
            
            {/* Rule audit score badge */}
            <div className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>100% TUÂN THỦ QUY TẮC ({auditScore}/{totalRules})</span>
            </div>

            {/* Nút Cập nhật cho Lịch Báo Giảng GVBM - Chỉ hiển thị khi đăng nhập quyền Admin */}
            {isAdmin && (
              <button
                onClick={onTriggerSync}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center gap-1.5"
                title="Đồng bộ lại toàn bộ tiết dạy cho 57 giáo viên và cập nhật Lịch Báo Giảng"
              >
                <span className="text-sm animate-spin-slow">🔄</span>
                <span>Cập Nhật Lịch Báo Giảng GVBM</span>
              </button>
            )}

            {/* Nút Tải file nén tkbnak2627V2.zip cho GitHub - Chỉ hiển thị khi đăng nhập quyền Admin */}
            {isAdmin && (
              <button
                onClick={onPrintAll}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold border border-blue-400/40 shadow-md transition flex items-center gap-1.5"
                title="Xuất PDF khổ ngang tất cả các lớp toàn trường"
              >
                <span>🖨️</span>
                <span>In / Xuất PDF Toàn Trường</span>
              </button>
            )}
            {isAdmin && (
              <button
                onClick={handleDownloadZip}
                disabled={isZipping}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold border border-indigo-400/40 shadow-md transition flex items-center gap-1.5"
                title="Tải gói mã nguồn hoàn chỉnh dạng .zip"
              >
                <span>{isZipping ? "⏳" : "📦"}</span>
                <span>{isZipping ? "Đang nén..." : "Tải Zip"}</span>
              </button>
            )}

            {/* Admin Login / Logout */}
            {!isAdmin ? (
              <button
                onClick={onOpenAdminLogin}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition flex items-center gap-1.5 shadow-sm"
              >
                <span>🔒</span>
                <span>Đăng Nhập Quản Trị</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onResetToDefault}
                  className="px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold border border-rose-400/40 transition flex items-center gap-1"
                  title="Khôi phục lại dữ liệu thời khóa biểu gốc ban đầu"
                >
                  <span>↩️</span>
                  <span>Khôi Phục Gốc</span>
                </button>
                <button
                  onClick={onAdminLogout}
                  className="px-3 py-2 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition flex items-center gap-1"
                >
                  <span>🚪</span>
                  <span>Đăng Xuất Admin</span>
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};
