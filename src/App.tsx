import React, { useState, useEffect } from 'react';
import initialScheduleData from './data/initialSchedule.json';
import { CLASSES_CONFIG, SCHOOL_CONFIG, TEACHERS_CONFIG } from './data/tkbConfig';
import { ClassSchedule, FullSchedule, PeriodSlot, SyncReport } from './types/tkb';
import { Header } from './components/Header';
import { AllClassesPrintView } from './components/AllClassesPrintView';
import { printElementDirectly } from './utils/pdfExportHelper';
import { Navigation, TabView } from './components/Navigation';
import { ClassView } from './components/ClassView';
import { TeacherView } from './components/TeacherView';
import { MasterView } from './components/MasterView';
import { AuditView } from './components/AuditView';
import { DataView } from './components/DataView';
import { ClassUploadModal } from './components/ClassUploadModal';
import { QuickEditCellModal } from './components/QuickEditCellModal';
import { SyncReportModal } from './components/SyncReportModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { auditScheduleRules, runSyncReport } from './utils/solver';
import { exportClassToExcel, exportTeacherLessonPlanToExcel } from './utils/excelHelper';
import { generateTeacherLessonPlans } from './utils/solver';

const LOCAL_STORAGE_KEY = 'tkb_nak_schedule_v2';
const ADMIN_AUTH_KEY = 'tkb_nak_admin_authenticated';

export default function App() {
  const [schedule, setSchedule] = useState<FullSchedule>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    }
    return (initialScheduleData.schedule as unknown) as FullSchedule;
  });

  const [currentView, setCurrentView] = useState<TabView>('class');
  const [selectedClass, setSelectedClass] = useState<string>('1.1');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('t_ta_phuong');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
  });

  // Modals state
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [uploadClassId, setUploadClassId] = useState<string>('1.1');
  const [isSyncModalOpen, setIsSyncModalOpen] = useState<boolean>(false);
  const [syncReport, setSyncReport] = useState<SyncReport | null>(null);

  // Quick edit cell modal state
  const [editCellState, setEditCellState] = useState<{
    isOpen: boolean;
    classId: string;
    dayId: string;
    period: number;
  }>({
    isOpen: false,
    classId: '1.1',
    dayId: 'T2',
    period: 1
  });

  // Toast message state
  
useEffect(() => {
    fetch('/api/schedule')
      .then(res => res.json())
      .then(data => {
        if (data && data.schedule) {
          const { hasChanges, newSched } = syncScheduleWithConfig(data.schedule);
          setSchedule(newSched);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSched));
          
          if (hasChanges) {
            // Tự động lưu ngược lại server nếu phát hiện cấu hình giáo viên thay đổi
            fetch('/api/schedule', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ schedule: newSched })
            }).catch(err => console.error("Auto-sync save failed:", err));
          }
        }
      })
      .catch(err => console.error("Could not fetch schedule from server:", err));
  }, []);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  
  const handlePrintAll = () => {
    printElementDirectly('allClassesPrintArea', 'TKB_Toan_Truong');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Lưu vào localStorage mỗi khi schedule thay đổi


// Hàm đồng bộ dữ liệu giáo viên từ cấu hình (tkbConfig.ts) vào TKB hiện tại
  const syncScheduleWithConfig = (sched: FullSchedule): { hasChanges: boolean, newSched: FullSchedule } => {
    let hasChanges = false;
    const newSched: FullSchedule = JSON.parse(JSON.stringify(sched));

    for (const [classId, classSched] of Object.entries(newSched)) {
      const cConfig = CLASSES_CONFIG[classId];
      if (!cConfig) continue;

      for (const [dayId, daySched] of Object.entries(classSched)) {
        for (const [period, slot] of Object.entries(daySched)) {
          let expectedTeacherId = slot.teacher_id;
          
          // 1. Cập nhật ID giáo viên bộ môn nếu cấu hình lớp có thay đổi
          // CHỈ áp dụng nếu tiết này chưa bị chỉnh sửa thủ công (không có cờ isCustom)
          if (!slot.isCustom) {
            if (slot.subject === 'TA') expectedTeacherId = cConfig.taTeacher;
            else if (slot.subject === 'GDTC') expectedTeacherId = cConfig.gdtcTeacher;
            else if (slot.subject === 'NT(ÂN)') expectedTeacherId = cConfig.anTeacher;
            else if (slot.subject === 'TH') expectedTeacherId = cConfig.thTeacher;
            // Nếu môn do GVCN dạy thì ID là gvcn_...
            else if (['TV', 'Toán', 'ĐĐ', 'TNXH', 'KH', 'LSĐL', 'HĐTN(CĐ)', 'HĐTN(SHL)', 'NT(MT)', 'CN'].includes(slot.subject)) {
              expectedTeacherId = cConfig.gvcn;
            }
          }
          
          if (slot.teacher_id !== expectedTeacherId) {
            slot.teacher_id = expectedTeacherId;
            hasChanges = true;
          }

          // 2. Cập nhật tên giáo viên (bao gồm GVCN, bộ môn, môn liên kết) từ TEACHERS_CONFIG
          const teacherConfig = TEACHERS_CONFIG[slot.teacher_id];
          if (teacherConfig && slot.teacher_name !== teacherConfig.short) {
            slot.teacher_name = teacherConfig.short;
            hasChanges = true;
          }
        }
      }
    }
    return { hasChanges, newSched };
  };

  const saveSchedule = (newSched: FullSchedule) => {
    setSchedule(newSched);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSched));
      // Save to server so it's globally persistent
      fetch('/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ schedule: newSched })
      }).catch(err => console.error("Error saving schedule to server:", err));
    } catch (e) {
      console.error("LocalStorage save error:", e);
    }
  };

  // 1. Lưu TKB của 1 lớp từ Upload Modal
  const handleSaveClassSchedule = (classId: string, newClassSchedule: ClassSchedule) => {
    const updated: FullSchedule = {
      ...schedule,
      [classId]: newClassSchedule
    };
    saveSchedule(updated);
    showToast(`Đã lưu và cập nhật Thời khóa biểu thành công cho Lớp ${classId}!`);
  };

  // 2. Chỉnh sửa nhanh 1 ô tiết học
  const handleEditCell = (classId: string, dayId: string, period: number) => {
    setEditCellState({
      isOpen: true,
      classId,
      dayId,
      period
    });
  };

  const handleSaveCell = (classId: string, dayId: string, period: number, newSlot: PeriodSlot | null) => {
    const classSched = { ...(schedule[classId] || {}) };
    const daySched = { ...(classSched[dayId] || {}) };

    if (newSlot) {
      daySched[period.toString()] = newSlot;
    } else {
      delete daySched[period.toString()];
    }

    classSched[dayId] = daySched;
    const updated: FullSchedule = {
      ...schedule,
      [classId]: classSched
    };

    saveSchedule(updated);
    showToast(`Đã cập nhật Tiết ${period} (${dayId}) của Lớp ${classId}!`);
  };

  // 3. Khôi phục TKB về bản gốc ban đầu
  const handleResetToDefault = () => {
    if (window.confirm("Thầy/Cô có chắc chắn muốn khôi phục lại toàn bộ Thời khóa biểu gốc ban đầu của trường không? Các chỉnh sửa thủ công sẽ được đặt lại.")) {
      const defaultSched = (initialScheduleData.schedule as unknown) as FullSchedule;
      saveSchedule(defaultSched);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      showToast("Đã khôi phục lại dữ liệu Thời khóa biểu gốc chuẩn ban đầu!");
    }
  };

  // 4. Kích hoạt đồng bộ Lịch Báo Giảng cho GV bộ môn
  const handleTriggerSync = () => {
    const report = runSyncReport(schedule);
    setSyncReport(report);
    setIsSyncModalOpen(true);
  };

  // 5. Quản trị đăng nhập / đăng xuất
  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    showToast("Đã đăng nhập thành công vào quyền Quản trị BGH!");
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    showToast("Đã đăng xuất khỏi chế độ Quản trị!");
  };

  // 6. In và Xuất Excel
  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (currentView === 'class') {
      exportClassToExcel(selectedClass, schedule);
      showToast(`Đã xuất file Excel Thời khóa biểu Lớp ${selectedClass}!`);
    } else if (currentView === 'teacher') {
      const plans = generateTeacherLessonPlans(schedule);
      const plan = plans[selectedTeacher];
      if (plan) {
        exportTeacherLessonPlanToExcel(selectedTeacher, plan);
        showToast(`Đã xuất file Excel Lịch Báo Giảng của Giáo viên ${plan.teacherName}!`);
      }
    } else {
      exportClassToExcel(selectedClass, schedule);
      showToast(`Đã xuất file Excel Thời khóa biểu Lớp ${selectedClass}!`);
    }
  };

  const auditData = auditScheduleRules(schedule);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800 antialiased font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 text-xs sm:text-sm font-bold animate-slide-up no-print">
          <span className="text-emerald-400 text-lg">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onAdminLogout={handleAdminLogout}
        onTriggerSync={handleTriggerSync}
        onResetToDefault={handleResetToDefault}
        auditScore={auditData.score}
        totalRules={auditData.total}
        currentSchedule={schedule}
        onPrintAll={handlePrintAll}
      />

      {/* Navigation */}
      <Navigation
        currentView={currentView}
        onViewChange={(view) => setCurrentView(view)}
        isAdmin={isAdmin}
        
        onExportExcel={handleExportExcel}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
        {currentView === 'class' && (
          <ClassView
            schedule={schedule}
            selectedClass={selectedClass}
            onSelectClass={setSelectedClass}
            isAdmin={isAdmin}
            onOpenUploadModal={(cId) => {
              setUploadClassId(cId);
              setIsUploadModalOpen(true);
            }}
            onEditCell={handleEditCell}
          />
        )}

        {currentView === 'teacher' && (
          <TeacherView
            schedule={schedule}
            selectedTeacher={selectedTeacher}
            onSelectTeacher={setSelectedTeacher}
            onTriggerSync={handleTriggerSync}
            isAdmin={isAdmin}
          />
        )}

        {currentView === 'master' && (
          <MasterView schedule={schedule} />
        )}

        {currentView === 'audit' && (
          <AuditView schedule={schedule} />
        )}

        {currentView === 'data' && (
          <DataView schedule={schedule} />
        )}
        <AllClassesPrintView schedule={schedule} />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <div className="font-bold text-slate-800 text-sm">
            {SCHOOL_CONFIG.name} — NĂM HỌC {SCHOOL_CONFIG.year}
          </div>
          <div>
            Hiệu trưởng: <strong>{SCHOOL_CONFIG.principal}</strong> | Quản lý: {SCHOOL_CONFIG.district}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Hệ thống Thời Khóa Biểu Tự Động Hóa & Lịch Báo Giảng Giáo Viên Bộ Môn — Phiên bản V2.4 (Branch: <strong>tkbnak2627V2</strong>)
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      <ClassUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        classId={uploadClassId}
        currentSchedule={schedule}
        onSaveClassSchedule={handleSaveClassSchedule}
      />

      <QuickEditCellModal
        isOpen={editCellState.isOpen}
        onClose={() => setEditCellState(prev => ({ ...prev, isOpen: false }))}
        classId={editCellState.classId}
        dayId={editCellState.dayId}
        period={editCellState.period}
        currentSchedule={schedule}
        onSaveCell={handleSaveCell}
      />

      <SyncReportModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        report={syncReport}
        onViewTeacherPlan={() => {
          setCurrentView('teacher');
        }}
      />

    </div>
  );
}
