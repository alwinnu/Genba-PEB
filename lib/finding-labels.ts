import type { FindingStatus, RiskLevel } from "@/lib/supabase/types";

export const STATUS_LABEL: Record<FindingStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_verification: "Menunggu Verifikasi",
  closed: "Closed",
};

// CLAUDE.md §7: open=blue, in_progress=yellow, waiting=purple, closed=green, overdue=red.
export const STATUS_CLASS: Record<FindingStatus, string> = {
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-900",
  waiting_verification: "bg-purple-100 text-purple-800",
  closed: "bg-green-100 text-green-800",
};

export const RISK_LABEL: Record<RiskLevel, string> = { high: "High", medium: "Medium", low: "Low" };

export const ACTION_LABEL: Record<string, string> = {
  created: "Membuat temuan",
  status_change: "Mengubah status",
  progress_update: "Update progress",
  closing_submitted: "Mengajukan closing",
  closing_approved: "Menyetujui closing",
  closing_rejected: "Menolak closing",
  pic_changed: "Mengganti PIC",
  due_date_changed: "Mengubah due date",
  photo_after_added: "Menambah foto after",
};

// Dates in the DB are plain YYYY-MM-DD; format them without a timezone shift.
const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export function formatDate(date: string | null | undefined) {
  return date ? dateFmt.format(new Date(date)) : "-";
}

export function formatDateTime(ts: string) {
  return dateTimeFmt.format(new Date(ts));
}

// Today in WIB, as YYYY-MM-DD.
export function todayWib() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export function dueText(dueDate: string | null, status: FindingStatus | null) {
  if (!dueDate || status === "closed") return null;
  const days = Math.round(
    (new Date(dueDate).getTime() - new Date(todayWib()).getTime()) / 86_400_000
  );
  if (days < 0) return { text: `Terlambat ${-days} hari`, late: true };
  if (days === 0) return { text: "Jatuh tempo hari ini", late: false };
  return { text: `Sisa ${days} hari`, late: false };
}

// Reporting period = calendar month in WIB, as "YYYY-MM".
export function currentPeriodWib() {
  return todayWib().slice(0, 7);
}

export function isPeriod(p: string | undefined): p is string {
  return !!p && /^\d{4}-(0[1-9]|1[0-2])$/.test(p);
}

// [from, to) bounds of a month in WIB, as ISO timestamps with offset.
export function periodRange(period: string) {
  const [y, m] = period.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return { from: `${period}-01T00:00:00+07:00`, to: `${next}-01T00:00:00+07:00` };
}

const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" });
export function formatPeriod(period: string) {
  return monthFmt.format(new Date(`${period}-01T00:00:00Z`));
}
