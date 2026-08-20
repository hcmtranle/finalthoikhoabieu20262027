import React from 'react';
import { SCHOOL_CONFIG } from '../data/tkbConfig';

interface AdminReportHeaderProps {
  subTitle?: string; // Ví dụ: "Khối 5 • Năm học 2026 - 2027" hoặc "Tổ Chuyên Môn / Bộ Môn • Năm học 2026 - 2027"
}

export const AdminReportHeader: React.FC<AdminReportHeaderProps> = ({
  subTitle = `Tổ Chuyên Môn / Bộ Môn • Năm học ${SCHOOL_CONFIG.year}`
}) => {
  const currentDate = new Date();
  const formattedDate = `${currentDate.getDate()}/${currentDate.getMonth() + 1}/${currentDate.getFullYear()}`;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-300 pb-3.5 gap-4">
      {/* Khối bên trái - Căn giữa nội bộ */}
      <div className="flex flex-col items-center text-center">
        <div className="text-[11px] sm:text-xs font-semibold text-slate-700 uppercase tracking-wide">
          UỶ BAN NHÂN DÂN PHƯỜNG ĐÔNG HƯNG THUẬN
        </div>
        <div className="relative my-0.5 inline-block">
          <div className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wide">
            {SCHOOL_CONFIG.name}
          </div>
          {/* Gạch chân 2/3 dòng */}
          <div className="w-2/3 mx-auto border-b-2 border-slate-800 mt-0.5"></div>
        </div>
        <div className="text-[10px] sm:text-[11px] text-slate-600 font-medium">
          {subTitle}
        </div>
      </div>

      {/* Khối bên phải - Căn giữa 2 dòng đầu */}
      <div className="flex flex-col items-center text-center">
        <div className="text-[11px] sm:text-xs font-bold text-slate-800 uppercase tracking-wide">
          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
        </div>
        <div className="relative my-0.5 inline-block">
          <div className="text-xs sm:text-sm font-black text-slate-900">
            Độc lập - Tự do - Hạnh phúc
          </div>
          {/* Gạch chân dòng Độc lập - Tự do - Hạnh phúc */}
          <div className="w-5/6 mx-auto border-b-2 border-slate-800 mt-0.5"></div>
        </div>
        <div className="text-[10px] sm:text-[11px] text-slate-600 italic">
          Đông Hưng Thuận, Ngày xuất: {formattedDate}
        </div>
      </div>
    </div>
  );
};
