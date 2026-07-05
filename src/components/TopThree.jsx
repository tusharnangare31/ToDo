import React, { useMemo } from "react";
import { isToday, PRIORITY_RANK } from "../utils/dateUtils";

const priorityBadge = { high: "badge-danger", medium: "badge-warn", low: "badge" };

export default function TopThree({ tasks = [] }) {
  const top = useMemo(() => {
    const todays = tasks
      .filter((t) => isToday(t.dueDate))
      .filter((t) => t.status !== "done" && t.status !== "failed");

    const sorted = [...todays].sort((a, b) => {
      if (a.isTop3 && !b.isTop3) return -1;
      if (!a.isTop3 && b.isTop3) return 1;
      return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
    });

    return sorted.slice(0, 3);
  }, [tasks]);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-200">Top 3 Today</h3>
        <span className="badge-accent">no excuses ({tasks.length} total tasks)</span>
      </div>

      {top.length === 0 ? (
        <div className="empty-state py-8">
          <div className="empty-state-icon">\U0001F3AF</div>
          <p className="empty-state-text">No top tasks for today. Add tasks with today\u2019s date.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {top.map((t, idx) => (
            <div
              key={t.id}
              className="flex items-start gap-3 p-3.5 rounded-xl border transition hover:bg-white/[0.03]"
              style={{ borderColor: "var(--border)" }}
            >
              <div
                className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                style={{ background: "var(--accent-dim)", color: "var(--accent)" }}
              >
                {idx + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-200 truncate">{t.title}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={priorityBadge[t.priority] || "badge"}>{t.priority}</span>
                  <span className="badge">#{t.type}</span>
                  {t.startTime && <span className="text-[10px] text-zinc-500">{t.startTime}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
