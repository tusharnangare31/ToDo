import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export default function ScoreHeatmap() {
  const user = auth.currentUser;

  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [daily, setDaily] = useState({}); // dateKey -> stats

  // Load all dailyStats for this user
  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const q = query(collection(db, "dailyStats"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      const map = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        map[data.dateKey] = data;
      });
      setDaily(map);
    };

    load();
  }, [user]);

  const monthTitle = useMemo(() => {
    return currentMonth.toLocaleString("en-IN", { month: "long", year: "numeric" });
  }, [currentMonth]);

  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);

    const padding = start.getDay(); // Sun-based
    const grid = [];

    for (let i = 0; i < padding; i++) grid.push(null);

    for (let d = 1; d <= end.getDate(); d++) {
      grid.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
    }

    while (grid.length % 7 !== 0) grid.push(null);

    return grid;
  }, [currentMonth]);

  const scoresThisMonth = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);

    const list = [];
    for (let d = 1; d <= end.getDate(); d++) {
      const key = dateKey(new Date(start.getFullYear(), start.getMonth(), d));
      list.push(daily[key]?.score || 0);
    }
    return list;
  }, [daily, currentMonth]);

  const maxScore = useMemo(() => {
    return Math.max(10, ...scoresThisMonth);
  }, [scoresThisMonth]);

  const colorClass = (score) => {
    // score intensity levels
    if (score <= 0) return "bg-white/5 border-white/10";
    if (score < maxScore * 0.25) return "bg-white/15 border-white/10";
    if (score < maxScore * 0.5) return "bg-white/25 border-white/10";
    if (score < maxScore * 0.75) return "bg-white/40 border-white/10";
    return "bg-white border-white";
  };

  return (
    <div className="card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-semibold">🔥 Discipline Heatmap</h3>
          <p className="text-xs text-zinc-400 mt-1">
            A month-view mirror of your execution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="btn-ghost"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
              )
            }
          >
            ◀
          </button>

          <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold">
            {monthTitle}
          </div>

          <button
            className="btn-ghost"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
              )
            }
          >
            ▶
          </button>
        </div>
      </div>

      {/* Week header */}
      <div className="grid grid-cols-7 text-[11px] text-zinc-400 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-2">
        {monthDays.map((d, idx) => {
          if (!d) {
            return (
              <div
                key={idx}
                className="h-14 rounded-2xl border border-white/5 bg-white/0"
              />
            );
          }

          const key = dateKey(d);
          const stat = daily[key] || { score: 0, completed: 0, postponed: 0, failed: 0 };
          const score = stat.score || 0;

          return (
            <div
              key={idx}
              title={`${key}\nScore: ${score}\n✅ ${stat.completed || 0}  ↩️ ${stat.postponed || 0}  ❌ ${stat.failed || 0}`}
              className={[
                "h-14 rounded-2xl border p-2 flex flex-col justify-between",
                colorClass(score),
              ].join(" ")}
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold">{d.getDate()}</span>
                {score !== 0 && (
                  <span className="text-[10px] px-2 py-1 rounded-full bg-black/40 text-white">
                    {score}
                  </span>
                )}
              </div>

              <div className="text-[10px] text-zinc-300">
                ✅ {stat.completed || 0}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex items-center justify-between flex-wrap gap-3">
        <span className="text-xs text-zinc-400">
          More white = higher score
        </span>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400">Low</span>
          <div className="w-4 h-4 rounded border border-white/10 bg-white/5" />
          <div className="w-4 h-4 rounded border border-white/10 bg-white/15" />
          <div className="w-4 h-4 rounded border border-white/10 bg-white/25" />
          <div className="w-4 h-4 rounded border border-white/10 bg-white/40" />
          <div className="w-4 h-4 rounded border border-white bg-white" />
          <span className="text-xs text-zinc-400">High</span>
        </div>
      </div>
    </div>
  );
}
