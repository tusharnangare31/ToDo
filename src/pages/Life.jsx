import React, { useMemo, useState } from "react";
import { getDayOfYear, getTotalDaysInYear, daysInMonth } from "../utils/dateUtils";
import { useSEO } from "../hooks/useSEO";

function monthTitle(year, monthIndex) {
  return new Date(year, monthIndex, 1).toLocaleString("en-IN", { month: "long" });
}

export default function Life() {
  const now = new Date();
  const year = now.getFullYear();

  const dayOfYear = getDayOfYear(now);
  const totalDays = getTotalDaysInYear(year);

  const remaining = totalDays - dayOfYear;
  const progress = Math.round((dayOfYear / totalDays) * 100);

  useSEO({
    title: "Life Calendar",
    description: "Visualize your entire year as a grid of days. Watch time pass in real-time."
  });

  // ✅ view modes
  const [viewMode, setViewMode] = useState("year_days"); // year_days | year_months

  // ✅ Year Days (one go)
  const daysArray = useMemo(() => {
    return Array.from({ length: totalDays }, (_, i) => i + 1);
  }, [totalDays]);

  // ✅ Year Month Wise (12 blocks)
  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, m) => {
      const count = daysInMonth(year, m);
      return {
        monthIndex: m,
        name: monthTitle(year, m),
        days: Array.from({ length: count }, (_, i) => i + 1),
      };
    });
  }, [year]);

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">⏳ Life Calendar</h1>
            <p>The year is moving — every circle is one day of your life.</p>
          </div>

          <span className="badge-accent mt-2">{year}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-label">Days Passed</div>
          <div className="stat-value text-[var(--success)]">✅ {dayOfYear}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Days Remaining</div>
          <div className="stat-value text-[var(--warn)]">⏳ {remaining}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Progress</div>
          <div className="stat-value text-[var(--accent)]">📈 {progress}%</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Today</div>
          <div className="stat-value text-[var(--text-primary)]">📅 Day {dayOfYear}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Year Progress</h3>
          <span className="badge-accent">{progress}%</span>
        </div>

        <div className="w-full bg-[var(--glass)] border border-[var(--border)] rounded-full h-3 overflow-hidden">
          <div className="h-3 transition-all duration-1000 ease-out" style={{ width: `${progress}%`, backgroundColor: "var(--success)" }} />
        </div>

        <p className="text-xs text-[var(--text-muted)] mt-4 font-medium">
          Green = days completed. Black = days waiting.
        </p>
      </div>

      {/* Controls */}
      <div className="section-card">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="section-title">Views</h3>
            <p className="text-sm font-medium text-[var(--text-muted)] mt-1">
              Choose how to see your year.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              className={[
                viewMode === "year_days" ? "btn-primary shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "btn-ghost",
                "w-48 h-10 flex items-center justify-center font-bold text-sm",
              ].join(" ")}
              onClick={() => setViewMode("year_days")}
            >
              🟢 Year Days
            </button>

            <button
              className={[
                viewMode === "year_months" ? "btn-primary shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "btn-ghost",
                "w-48 h-10 flex items-center justify-center font-bold text-sm",
              ].join(" ")}
              onClick={() => setViewMode("year_months")}
            >
              📦 Month Wise
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Year Days View */}
      {viewMode === "year_days" && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="section-title">🟢 Whole Year Days</h3>
            <span className="badge-accent">
              {dayOfYear}/{totalDays}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {daysArray.map((day) => {
              const passed = day <= dayOfYear;
              const today = day === dayOfYear;

              return (
                <div
                  key={day}
                  title={`Day ${day} of ${totalDays}`}
                  className={[
                    "w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] md:text-[11px] font-bold",
                    "border transition-all duration-300 select-none",
                    passed
                      ? "bg-[var(--success)] text-[var(--bg-primary)] border-transparent"
                      : "bg-[var(--glass)] text-[var(--text-muted)] border-[var(--border)]",
                    today ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-primary)] animate-pulse" : "",
                  ].join(" ")}
                >
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ✅ Year Month Wise View */}
      {viewMode === "year_months" && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="section-title">📦 Year Month Wise</h3>
            <span className="badge-accent">{year}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {months.map((m) => (
              <div
                key={m.monthIndex}
                className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--glass)]"
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="font-bold text-[var(--text-primary)]">{m.name}</p>
                  <span className="badge">{m.days.length} days</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {m.days.map((d) => {
                    const date = new Date(year, m.monthIndex, d);
                    const thisDay = getDayOfYear(date);

                    const passed = thisDay <= dayOfYear;
                    const today = thisDay === dayOfYear;

                    return (
                      <div
                        key={`${m.monthIndex}-${d}`}
                        title={`${m.name} ${d}, ${year} • Day ${thisDay}`}
                        className={[
                          "w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] md:text-[11px] font-bold",
                          "border transition-all duration-300 select-none",
                          passed
                            ? "bg-[var(--success)] text-[var(--bg-primary)] border-transparent"
                            : "bg-[var(--glass-light)] text-[var(--text-muted)] border-[var(--border)] hover:bg-[var(--glass-hover)]",
                          today
                            ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-primary)] animate-pulse"
                            : "",
                        ].join(" ")}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--glass)] hover:bg-[var(--glass-hover)] transition-all">
          <p className="text-sm font-bold text-[var(--text-primary)]">✅ Completed</p>
          <p className="text-xs font-medium text-[var(--text-muted)] mt-2">
            Days you already lived this year:{" "}
            <span className="text-[var(--text-primary)] font-bold">{dayOfYear}</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--glass)] hover:bg-[var(--glass-hover)] transition-all">
          <p className="text-sm font-bold text-[var(--text-primary)]">⏳ Remaining</p>
          <p className="text-xs font-medium text-[var(--text-muted)] mt-2">
            Days still in your hands:{" "}
            <span className="text-[var(--text-primary)] font-bold">{remaining}</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-dim)] hover:bg-[var(--accent)]/10 transition-all">
          <p className="text-sm font-bold text-[var(--accent)]">🎯 Meaning</p>
          <p className="text-xs font-medium text-[var(--accent)] mt-2 opacity-90">
            Not motivation — only execution survives time.
          </p>
        </div>
      </div>
    </div>
  );
}
