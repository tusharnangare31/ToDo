import React, { useMemo } from "react";

function isToday(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return dateStr === `${y}-${m}-${d}`;
}

function isOverdue(task) {
  if (!task?.dueDate) return false;
  if (task.status === "completed") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

export default function DashboardStats({ tasks = [] }) {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status !== "completed").length;
    const todayTasks = tasks.filter((t) => isToday(t.dueDate)).length;
    const overdue = tasks.filter(isOverdue).length;

    // ✅ Discipline Score (simple + effective)
    // Completed gives points, overdue reduces points
    let score = completed * 10 - overdue * 15;
    if (score < 0) score = 0;
    if (score > 100) score = 100;

    return { total, completed, pending, todayTasks, overdue, score };
  }, [tasks]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <div className="card p-4">
        <p className="text-xs text-zinc-400">Today</p>
        <p className="text-2xl font-bold mt-1">{stats.todayTasks}</p>
      </div>

      <div className="card p-4">
        <p className="text-xs text-zinc-400">Completed</p>
        <p className="text-2xl font-bold mt-1">{stats.completed}</p>
      </div>

      <div className="card p-4">
        <p className="text-xs text-zinc-400">Pending</p>
        <p className="text-2xl font-bold mt-1">{stats.pending}</p>
      </div>

      <div className="card p-4">
        <p className="text-xs text-zinc-400">Overdue</p>
        <p className="text-2xl font-bold mt-1">{stats.overdue}</p>
      </div>

      <div className="card p-4 col-span-2 lg:col-span-1">
        <p className="text-xs text-zinc-400">Discipline Score</p>
        <p className="text-2xl font-bold mt-1">{stats.score}/100</p>
        <div className="mt-3 h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-2 bg-white"
            style={{ width: `${stats.score}%` }}
          />
        </div>
      </div>
    </div>
  );
}
