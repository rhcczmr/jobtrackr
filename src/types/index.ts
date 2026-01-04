// Enums
export type JobType = "WFO" | "WFH" | "HYBRID" | "REMOTE";
export type Status =
  | "SAVED"
  | "APPLIED"
  | "REVIEWED"
  | "ASSESSMENT"
  | "INTERVIEW_HR"
  | "INTERVIEW_USER"
  | "INTERVIEW_FINAL"
  | "OFFERING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN"
  | "GHOSTED";
export type ReminderType = "FOLLOW_UP" | "INTERVIEW" | "DEADLINE" | "CUSTOM";

// Interfaces
export interface JobApplication {
  id: string;
  companyName: string;
  position: string;
  jobType: JobType;
  location: string | null;
  jobDescription: string | null;
  platform: string;
  applicationUrl: string | null;
  cvFileUrl: string | null;
  cvFileName: string | null;
  accountUsed: string | null;
  status: Status;
  appliedAt: Date | string;
  proofFileUrl: string | null;
  proofFileName: string | null;
  notes: string | null;
  salary: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Reminder {
  id: string;
  jobApplicationId: string | null;
  title: string;
  description: string | null;
  remindAt: Date | string;
  isCompleted: boolean;
  type: ReminderType;
  createdAt: Date | string;
  jobApplication?: JobApplication | null;
}

export interface Achievement {
  id: string;
  code: string;
  unlockedAt: Date | string;
}

export interface Settings {
  id: string;
  dailyGoal: number;
  reminderDays: number;
  theme: string;
  language: string;
  updatedAt: Date | string;
}

// Labels
export const STATUS_LABELS: Record<Status, string> = {
  SAVED: "Disimpan",
  APPLIED: "Sudah Dilamar",
  REVIEWED: "Sedang Direview",
  ASSESSMENT: "Test/Assessment",
  INTERVIEW_HR: "Interview HR",
  INTERVIEW_USER: "Interview User",
  INTERVIEW_FINAL: "Interview Final",
  OFFERING: "Dapat Offering",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
  WITHDRAWN: "Dibatalkan",
  GHOSTED: "Tidak Ada Kabar",
};

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  WFO: "Work From Office",
  WFH: "Work From Home",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const REMINDER_TYPE_LABELS: Record<ReminderType, string> = {
  FOLLOW_UP: "Follow Up",
  INTERVIEW: "Interview",
  DEADLINE: "Deadline",
  CUSTOM: "Custom",
};

// Status Colors for Badges
export const STATUS_COLORS: Record<Status, string> = {
  SAVED: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  APPLIED: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  REVIEWED: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  ASSESSMENT: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  INTERVIEW_HR: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  INTERVIEW_USER: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  INTERVIEW_FINAL: "bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30",
  OFFERING: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  ACCEPTED: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  REJECTED: "bg-red-500/20 text-red-400 border-red-500/30",
  WITHDRAWN: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  GHOSTED: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

// Job Type Colors
export const JOB_TYPE_COLORS: Record<JobType, string> = {
  WFO: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  WFH: "bg-green-500/20 text-green-400 border-green-500/30",
  HYBRID: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  REMOTE: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
};

// Reminder Type Colors
export const REMINDER_TYPE_COLORS: Record<ReminderType, string> = {
  FOLLOW_UP: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  INTERVIEW: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  DEADLINE: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  CUSTOM: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
};

// Chart Colors
export const STATUS_CHART_COLORS: Record<Status, string> = {
  SAVED: "#64748b",
  APPLIED: "#3b82f6",
  REVIEWED: "#06b6d4",
  ASSESSMENT: "#a855f7",
  INTERVIEW_HR: "#6366f1",
  INTERVIEW_USER: "#8b5cf6",
  INTERVIEW_FINAL: "#d946ef",
  OFFERING: "#f59e0b",
  ACCEPTED: "#10b981",
  REJECTED: "#ef4444",
  WITHDRAWN: "#f97316",
  GHOSTED: "#6b7280",
};

export const JOB_TYPE_CHART_COLORS: Record<JobType, string> = {
  WFO: "#3b82f6",
  WFH: "#10b981",
  HYBRID: "#a855f7",
  REMOTE: "#06b6d4",
};

// Default platforms
export const DEFAULT_PLATFORMS = [
  "LinkedIn",
  "Glints",
  "JobStreet",
  "Indeed",
  "Kalibrr",
  "Tech in Asia",
  "Dealls",
  "Jobhun",
  "Urbanhire",
  "Company Website",
  "Referral",
  "Other",
];

// All Status values for iteration
export const ALL_STATUSES: Status[] = [
  "SAVED",
  "APPLIED",
  "REVIEWED",
  "ASSESSMENT",
  "INTERVIEW_HR",
  "INTERVIEW_USER",
  "INTERVIEW_FINAL",
  "OFFERING",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
  "GHOSTED",
];

// All JobType values for iteration
export const ALL_JOB_TYPES: JobType[] = ["WFO", "WFH", "HYBRID", "REMOTE"];

// All ReminderType values for iteration
export const ALL_REMINDER_TYPES: ReminderType[] = [
  "FOLLOW_UP",
  "INTERVIEW",
  "DEADLINE",
  "CUSTOM",
];

// Achievement definitions
export interface AchievementDefinition {
  code: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    code: "FIRST_APP",
    title: "First Step",
    description: "Submit lamaran pertama",
    icon: "🚀",
  },
  {
    code: "TEN_APPS",
    title: "Getting Started",
    description: "Submit 10 lamaran",
    icon: "📝",
  },
  {
    code: "FIFTY_APPS",
    title: "Job Hunter",
    description: "Submit 50 lamaran",
    icon: "🎯",
  },
  {
    code: "HUNDRED_APPS",
    title: "Persistent",
    description: "Submit 100 lamaran",
    icon: "💪",
  },
  {
    code: "FIRST_INTERVIEW",
    title: "Called Back",
    description: "Dapat interview pertama",
    icon: "📞",
  },
  {
    code: "FIRST_OFFER",
    title: "Wanted",
    description: "Dapat offering pertama",
    icon: "🎁",
  },
  {
    code: "FIRST_ACCEPTED",
    title: "Mission Complete",
    description: "Diterima kerja!",
    icon: "🏆",
  },
  {
    code: "WEEK_STREAK",
    title: "Consistency",
    description: "Apply setiap hari selama 7 hari",
    icon: "🔥",
  },
  {
    code: "MULTI_PLATFORM",
    title: "Diversified",
    description: "Apply di 5+ platform berbeda",
    icon: "🌐",
  },
  {
    code: "HIGH_SUCCESS",
    title: "Quality Over Quantity",
    description: "Success rate > 20%",
    icon: "⭐",
  },
];

// LocalStorage Keys
export const STORAGE_KEYS = {
  DRAFT: "jobtrackr_draft",
  PLATFORMS: "jobtrackr_platforms",
} as const;

// Navigation Items
export interface NavItem {
  title: string;
  href: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/", icon: "LayoutDashboard" },
  { title: "Tambah Lamaran", href: "/add", icon: "PlusCircle" },
  { title: "Semua Lamaran", href: "/applications", icon: "FileText" },
  { title: "Analytics", href: "/analytics", icon: "BarChart3" },
  { title: "Pengingat", href: "/reminders", icon: "Bell" },
  { title: "Achievement", href: "/achievements", icon: "Trophy" },
  { title: "Settings", href: "/settings", icon: "Settings" },
];