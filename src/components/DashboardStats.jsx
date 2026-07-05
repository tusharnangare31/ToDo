import React, { useMemo } from "react";
import { isToday, isOverdue } from "../utils/dateUtils";

export default function DashboardStats({ tasks = [] }) {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "done").length;
    const pending = tasks.filter((t) => t.status === "pending" || t.status === "doing").length;
    const todayTasks = tasks.filter((t) => isToday(t.dueDate)).length;
    const overdue = tasks.filter(isOverdue).length;
    const failed = tasks.filter((t) => t.status === "failed").length;

    const totalActionable = completed + overdue + failed;
    let score = totalActionable > 0
      ? Math.round((completed / totalActionable) * 100)
      : 0;
    score = Math.max(0, Math.min(100, score));

    return { total, completed, pending, todayTasks, overdue, failed, score };
  }, [tasks]);

  const scoreColor = stats.score >= 70 ? "var(--success)" : stats.score >= 40 ? "var(--warn)" : "var(--danger)";

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in stagger">
      <div className="stat-card">
        <div className="stat-label">Tasks Today</div>
        <div className="stat-value">{stats.total}</div>
      </div>
      
      <div className="stat-card">
        <div className="stat-label">Completed</div>
        <div className="stat-value text-[var(--success)]">{stats.completed}</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Pending / Overdue</div>
        <div className="stat-value">
          <span className="text-[var(--warn)]">{stats.pending}</span>
          <span className="text-[var(--text-muted)] text-lg mx-1">/</span>
          <span className="text-[var(--danger)]">{stats.overdue}</span>
        </div>
      </div>

      <div className="stat-card" style={{ borderBottom: `2px solid ${scoreColor}` }}>
        <div className="stat-label flex items-center justify-between">
          <span>Discipline Score</span>
          <span className="text-xs">🔥</span>
        </div>
        <div className="stat-value" style={{ color: scoreColor }}>
          {stats.score}%
        </div>
      </div>
    </div>
  );
}
