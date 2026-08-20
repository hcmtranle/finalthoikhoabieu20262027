export interface SchoolInfo {
  name: string;
  district: string;
  principal: string;
  year: string;
  yearShort: string;
  scale: string;
  adminPass: string;
}

export interface DayInfo {
  id: string; // "T2" | "T3" | "T4" | "T5" | "T6"
  name: string;
  fullName: string;
}

export interface TimeSlot {
  period: number | string;
  session: "SÁNG" | "CHIỀU" | "Ra chơi" | "Nghỉ trưa";
  name: string;
  label: string;
  time: string;
  timeFull: string;
  note?: string;
  isBreak?: boolean;
}

export interface SubjectColor {
  bg: string;
  border: string;
  text: string;
  badge: string;
  name: string;
  hex: {
    bg: string;
    border: string;
    text: string;
  };
  icon?: string;
}

export interface ClassInfo {
  grade: number;
  gvcn: string;
  gvcnName: string;
  gvcnShort: string;
  taTeacher: string;
  gdtcTeacher: string;
  anTeacher: string;
  thTeacher: string;
}

export interface TeacherInfo {
  id: string;
  name: string;
  short: string;
  type: "specialist" | "partner" | "gvcn";
  subject: string;
  assigned: string;
}

export interface PeriodSlot {
  subject: string;
  teacher_id: string;
  teacher_name: string;
  isCustom?: boolean;
}

export interface DaySchedule {
  [period: string]: PeriodSlot;
}

export interface ClassSchedule {
  [day: string]: DaySchedule; // "T2", "T3", ...
}

export interface FullSchedule {
  [classId: string]: ClassSchedule;
}

export interface LessonPlanRow {
  dayId: string;
  dayName: string;
  session: "SÁNG" | "CHIỀU";
  period: number;
  time: string;
  classId: string;
  subjectCode: string;
  subjectName: string;
  lessonName?: string;
  note?: string;
  isConflict?: boolean;
}

export interface TeacherLessonPlan {
  teacherId: string;
  teacherName: string;
  teacherType: string;
  subject: string;
  totalPeriods: number;
  periodsByDay: { [dayId: string]: number };
  scheduleRows: LessonPlanRow[];
  conflicts: string[];
}

export interface SyncReport {
  timestamp: string;
  totalClasses: number;
  totalTeachers: number;
  totalPeriods: number;
  specialistCount: number;
  partnerCount: number;
  gvcnCount: number;
  conflictsCount: number;
  conflictDetails: {
    teacherId: string;
    teacherName: string;
    dayId: string;
    period: number;
    classes: string[];
  }[];
  message: string;
}

export interface AuditRuleResult {
  id: number;
  name: string;
  category: string;
  passed: boolean;
  score: number;
  total: number;
  details: string;
  violations?: string[];
}
