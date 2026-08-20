import React, { useState, useRef } from 'react';
import { CLASSES_CONFIG, DAYS_CONFIG, PRINT_SUBJECT_NAMES, SUBJECT_COLORS, TIME_SLOTS } from '../data/tkbConfig';
import { ClassSchedule, FullSchedule } from '../types/tkb';
import { generateClassTemplateExcel, parseUploadedClassFile } from '../utils/excelHelper';

interface ClassUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  currentSchedule: FullSchedule;
  onSaveClassSchedule: (classId: string, newSchedule: ClassSchedule) => void;
}

export const ClassUploadModal: React.FC<ClassUploadModalProps> = ({
  isOpen,
  onClose,
  classId,
  currentSchedule,
  onSaveClassSchedule
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [previewSchedule, setPreviewSchedule] = useState<ClassSchedule | null>(null);
  const [parseResult, setParseResult] = useState<{
    success: boolean;
    errors: string[];
    warnings: string[];
    totalAssigned: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cInfo = CLASSES_CONFIG[classId];

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setParseResult(null);
    setPreviewSchedule(null);

    const result = await parseUploadedClassFile(file, classId, currentSchedule);
    setIsProcessing(false);
    setParseResult(result);
    if (result.success && result.newSchedule) {
      setPreviewSchedule(result.newSchedule);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSave = () => {
    if (previewSchedule) {
      onSaveClassSchedule(classId, previewSchedule);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full p-5 sm:p-7 space-y-5 animate-scale-up max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-xl font-bold">
              📤
            </span>
            <div>
              <h3 className="font-black text-slate-900 text-base sm:text-lg">
                Upload Thời Khóa Biểu — Lớp {classId}
              </h3>
              <p className="text-xs text-slate-500">
                Khối {cInfo?.grade} • GVCN: {cInfo?.gvcnName} ({cInfo?.gvcnShort})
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

        {/* Modal Body - Scrollable */}
        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          
          {/* Bước 1: Tải file mẫu & Hướng dẫn */}
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-blue-900 flex items-center gap-1.5">
                <span>📌</span>
                <span>Bước 1: Tải file mẫu Excel chuẩn cho Lớp {classId} (nếu chưa có)</span>
              </div>
              <p className="text-blue-700">
                File mẫu đã được cấu hình sẵn các thứ trong tuần (T2 - T6) và danh mục mã môn học chuẩn.
              </p>
            </div>
            <button
              onClick={() => generateClassTemplateExcel(classId)}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition whitespace-nowrap shadow-xs flex items-center justify-center gap-1"
            >
              <span>📥</span>
              <span>Tải File Mẫu Excel</span>
            </button>
          </div>

          {/* Bước 2: Kéo thả hoặc chọn file tải lên */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/50 rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
              📊
            </div>
            <div className="font-bold text-slate-800 text-sm">
              {selectedFile ? selectedFile.name : "Nhấp vào đây hoặc Kéo & Thả file Excel / CSV vào đây"}
            </div>
            <div className="text-xs text-slate-500">
              Hỗ trợ định dạng: <strong>.xlsx, .xls, .csv</strong> (Tối đa 10MB)
            </div>
          </div>

          {/* Trạng thái đang xử lý */}
          {isProcessing && (
            <div className="p-4 text-center text-xs text-slate-600 font-semibold animate-pulse">
              ⏳ Đang đọc và phân tích dữ liệu thời khóa biểu...
            </div>
          )}

          {/* Kết quả đọc file & Cảnh báo */}
          {parseResult && (
            <div className="space-y-3">
              {parseResult.success ? (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-medium flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">✅</span>
                    <span>
                      Đã đọc thành công <strong>{parseResult.totalAssigned} tiết học</strong> từ file. Vui lòng kiểm tra bản xem trước dưới đây.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 font-medium space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <span>❌</span> Lỗi đọc file:
                  </div>
                  <ul className="list-disc list-inside">
                    {parseResult.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {parseResult.warnings.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 font-medium space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <span>⚠️</span> Cảnh báo ({parseResult.warnings.length}):
                  </div>
                  <ul className="list-disc list-inside max-h-24 overflow-y-auto">
                    {parseResult.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* BẢN XEM TRƯỚC (PREVIEW) */}
          {previewSchedule && (
            <div className="space-y-2">
              <div className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>👀</span>
                <span>Bản xem trước thời khóa biểu sẽ lưu cho Lớp {classId}:</span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-300 max-h-60 overflow-y-auto">
                <table className="w-full text-xs text-center border-collapse">
                  <thead>
                    <tr className="bg-slate-800 text-white font-bold">
                      <th className="p-2 border-r border-slate-700 w-16">Tiết</th>
                      {DAYS_CONFIG.map(d => (
                        <th key={d.id} className="p-2 border-r border-slate-700 last:border-r-0 min-w-[100px]">
                          {d.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(p => (
                      <tr key={p} className="border-b border-slate-200 hover:bg-slate-50">
                        <td className="p-1.5 font-bold bg-slate-100 border-r border-slate-300">
                          Tiết {p}
                        </td>
                        {DAYS_CONFIG.map(d => {
                          const slot = previewSchedule[d.id]?.[p.toString()];
                          const subCode = slot?.subject || "";
                          const subStyle = SUBJECT_COLORS[subCode] || { bg: "bg-slate-100", text: "text-slate-700" };

                          return (
                            <td key={d.id} className="p-1.5 border-r border-slate-300 last:border-r-0">
                              {slot && slot.subject ? (
                                <div className={`p-1.5 rounded-md text-[11px] font-bold ${subStyle.bg} ${subStyle.text}`}>
                                  {PRINT_SUBJECT_NAMES[subCode] || subCode}
                                </div>
                              ) : (
                                <span className="text-slate-300">-</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
          >
            Hủy Bỏ
          </button>
          <button
            type="button"
            disabled={!previewSchedule}
            onClick={handleSave}
            className={`px-5 py-2 rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5 ${
              previewSchedule
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>💾</span>
            <span>Lưu & Cập Nhật Vào Hệ Thống</span>
          </button>
        </div>

      </div>
    </div>
  );
};
