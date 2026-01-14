import React, { useMemo, useState } from "react";

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = date - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
}

function getTotalDaysInYear(year) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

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

  // ✅ view modes
  const [viewMode, setViewMode] = useState("year_days"); // year_days | year_months
  const [showNumbers, setShowNumbers] = useState(true);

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
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold">⏳ Life Calendar</h2>
            <p className="text-sm text-zinc-400 mt-2">
              The year is moving — every circle is one day of your life.
            </p>
          </div>

          <span className="badge">{year}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs text-zinc-400">Days Passed</p>
          <p className="text-3xl font-bold mt-2">✅ {dayOfYear}</p>
        </div>

        <div className="card p-5">
          <p className="text-xs text-zinc-400">Days Remaining</p>
          <p className="text-3xl font-bold mt-2">⏳ {remaining}</p>
        </div>

        <div className="card p-5">
          <p className="text-xs text-zinc-400">Progress</p>
          <p className="text-3xl font-bold mt-2">📈 {progress}%</p>
        </div>

        <div className="card p-5">
          <p className="text-xs text-zinc-400">Today</p>
          <p className="text-3xl font-bold mt-2">📅 Day {dayOfYear}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">Year Progress</h3>
          <span className="badge">{progress}%</span>
        </div>

        <div className="w-full bg-white/5 border border-white/10 rounded-full h-3 overflow-hidden">
          <div className="h-3 bg-emerald-400" style={{ width: `${progress}%` }} />
        </div>

        <p className="text-xs text-zinc-400 mt-3">
          Green = days completed. Black = days waiting.
        </p>
      </div>

      {/* Controls */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
            <h3 className="font-semibold text-lg">Views</h3>
            <p className="text-sm text-zinc-400 mt-1">
                Choose how to see your year.
            </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
            {/* ✅ fixed size buttons */}
            <button
                className={[
                viewMode === "year_days" ? "btn-primary" : "btn-ghost",
                "w-[210px] h-11 flex items-center justify-center rounded-2xl",
                ].join(" ")}
                onClick={() => setViewMode("year_days")}
            >
                🟢 Year Days (One Go)
            </button>

            <button
                className={[
                viewMode === "year_months" ? "btn-primary" : "btn-ghost",
                "w-[210px] h-11 flex items-center justify-center rounded-2xl",
                ].join(" ")}
                onClick={() => setViewMode("year_months")}
            >
                📦 Year Month Wise
            </button>

            <button
                className={[
                showNumbers ? "btn-primary" : "btn-ghost",
                "w-[210px] h-11 flex items-center justify-center rounded-2xl",
                ].join(" ")}
                onClick={() => setShowNumbers((p) => !p)}
            >
                {showNumbers ? "🔢 Numbers ON" : "⚫ Numbers OFF"}
            </button>
            </div>
        </div>
    </div>

      {/* ✅ Year Days View */}
      {viewMode === "year_days" && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">🟢 Whole Year Days</h3>
            <span className="badge">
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
                    "w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold",
                    "border transition select-none",
                    passed
                      ? "bg-emerald-400 text-black border-emerald-300"
                      : "bg-white/5 text-zinc-400 border-white/10",
                    today ? "ring-2 ring-white ring-offset-2 ring-offset-black" : "",
                  ].join(" ")}
                >
                  {showNumbers ? day : ""}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ✅ Year Month Wise View */}
      {viewMode === "year_months" && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">📦 Year Month Wise</h3>
            <span className="badge">{year}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {months.map((m) => (
              <div
                key={m.monthIndex}
                className="p-4 rounded-3xl border border-white/10 bg-white/5"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold">{m.name}</p>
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
                          "w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold",
                          "border transition select-none",
                          passed
                            ? "bg-emerald-400 text-black border-emerald-300"
                            : "bg-white/5 text-zinc-400 border-white/10",
                          today
                            ? "ring-2 ring-white ring-offset-2 ring-offset-black"
                            : "",
                        ].join(" ")}
                      >
                        {showNumbers ? d : ""}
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-sm font-semibold">✅ Completed</p>
          <p className="text-xs text-zinc-400 mt-1">
            Days you already lived this year:{" "}
            <span className="text-white font-semibold">{dayOfYear}</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-sm font-semibold">⏳ Remaining</p>
          <p className="text-xs text-zinc-400 mt-1">
            Days still in your hands:{" "}
            <span className="text-white font-semibold">{remaining}</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-sm font-semibold">🎯 Meaning</p>
          <p className="text-xs text-zinc-400 mt-1">
            Not motivation — only execution survives time.
          </p>
        </div>
      </div>
    </div>
  );
}
