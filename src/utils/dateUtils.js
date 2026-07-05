/**
 * Centralized date utility functions.
 * All date key generation should use these instead of local copies.
 */

export function todayKey() {
  return formatDateKey(new Date());
}

export function tomorrowKey() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return formatDateKey(t);
}

export function yesterdayKey() {
  const t = new Date();
  t.setDate(t.getDate() - 1);
  return formatDateKey(t);
}

export function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dateKeyFromOffset(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(dateStr) {
  if (!dateStr) return false;
  return dateStr === todayKey();
}

export function isOverdue(task) {
  if (!task?.dueDate) return false;
  if (task.status === "done") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate + "T00:00:00");
  due.setHours(0, 0, 0, 0);
  return due < today;
}

export function timeToMinutes(t) {
  if (!t) return 99999;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = date - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
}

export function getTotalDaysInYear(year) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };
