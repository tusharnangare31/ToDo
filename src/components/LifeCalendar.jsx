import React, { useMemo } from "react";

function daysBetween(a, b) {
  const ms = 1000 * 60 * 60 * 24;
  return Math.floor((b - a) / ms);
}

export default function LifeCalendar() {
  const data = useMemo(() => {
    const now = new Date();

    const year = now.getFullYear();
    const startYear = new Date(year, 0, 1);
    const endYear = new Date(year, 11, 31);

    const dayOfYear = daysBetween(startYear, now) + 1;
    const totalDays = daysBetween(startYear, endYear) + 1;

    const remainingDays = totalDays - dayOfYear;
    const yearProgress = Math.round((dayOfYear / totalDays) * 100);

    // weeks
    const totalWeeks = Math.ceil(totalDays / 7);
    const weeksPassed = Math.ceil(dayOfYear / 7);
    const weeksRemaining = totalWeeks - weeksPassed;

    // month progress
    const startMonth = new Date(year, now.getMonth(), 1);
    const endMonth = new Date(year, now.getMonth() + 1, 0);
    const dayOfMonth = daysBetween(startMonth, now) + 1;
    const totalMonthDays = daysBetween(startMonth, endMonth) + 1;
    const monthProgress = Math.round((dayOfMonth / totalMonthDays) * 100);

    const todayText = now.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    return {
      year,
      todayText,
      dayOfYear,
      remainingDays,
      yearProgress,
      totalDays,
      totalWeeks,
      weeksPassed,
      weeksRemaining,
      monthProgress,
      dayOfMonth,
      totalMonthDays,
    };
  }, []);

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-lg">⏳ Life Calendar</h3>
          <p className="text-xs text-zinc-400 mt-1">{data.todayText}</p>
        </div>

        <span className="badge">{data.year}</span>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Days Passed</p>
          <p className="text-2xl font-bold mt-1">{data.dayOfYear}</p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Days Remaining</p>
          <p className="text-2xl font-bold mt-1">{data.remainingDays}</p>
        </div>
      </div>

      {/* Year Progress */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold">Year Progress</p>
          <span className="badge">{data.yearProgress}%</span>
        </div>

        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
          <div
            className="h-3 bg-white"
            style={{ width: `${data.yearProgress}%` }}
          />
        </div>

        <p className="text-xs text-zinc-400 mt-2">
          {data.dayOfYear} / {data.totalDays} days
        </p>
      </div>

      {/* Weeks & Month */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Weeks</p>
          <p className="text-sm mt-1 text-zinc-200">
            ✅ Passed: <span className="font-semibold text-white">{data.weeksPassed}</span>
          </p>
          <p className="text-sm text-zinc-200">
            ⏳ Left: <span className="font-semibold text-white">{data.weeksRemaining}</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-400">Month Progress</p>
            <span className="badge">{data.monthProgress}%</span>
          </div>

          <div className="mt-3 w-full bg-white/10 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 bg-white"
              style={{ width: `${data.monthProgress}%` }}
            />
          </div>

          <p className="text-xs text-zinc-400 mt-2">
            {data.dayOfMonth} / {data.totalMonthDays} days
          </p>
        </div>
      </div>

      {/* Motivation */}
      <div className="mt-5 p-4 rounded-3xl border border-white/10 bg-white/5 text-sm text-zinc-300 leading-relaxed">
        <span className="text-white font-semibold">Reminder:</span> a year is not long.
        Your future self is watching today.
      </div>
    </div>
  );
}
