import React, { useMemo } from "react";

function isToday(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return dateStr === `${y}-${m}-${d}`;
}

const priorityRank = { high: 3, medium: 2, low: 1 };

export default function TopThree({ tasks = [] }) {
  const top = useMemo(() => {
    const todays = tasks
      .filter((t) => isToday(t.dueDate))
      .filter((t) => t.status !== "completed");

    // pick top priority tasks
    const sorted = [...todays].sort(
      (a, b) => (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0)
    );

    return sorted.slice(0, 3);
  }, [tasks]);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">🔥 Top 3 (Today)</h3>
        <span className="badge">no excuses</span>
      </div>

      {top.length === 0 ? (
        <p className="text-sm text-zinc-400">
          No Top tasks for today. Add tasks with today’s date.
        </p>
      ) : (
        <div className="space-y-3">
          {top.map((t, idx) => (
            <div
              key={t.id}
              className="p-4 rounded-3xl bg-white/5 border border-white/10"
            >
              <p className="text-xs text-zinc-400 mb-1">Priority #{idx + 1}</p>
              <p className="font-semibold">{t.title}</p>
              <p className="text-xs text-zinc-400 mt-2">
                {t.startTime ? `⏰ ${t.startTime}` : "No time"}{" "}
                {t.endTime ? `→ ${t.endTime}` : ""}
              </p>
              <div className="mt-3 flex gap-2 flex-wrap">
                <span className="badge">#{t.type}</span>
                <span className="badge">{t.priority}</span>
                <span className="badge">{t.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
