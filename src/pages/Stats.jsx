import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import ScoreHeatmap from "../components/ScoreHeatmap";

function dateKeyFromOffset(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function Stats() {
  const user = auth.currentUser;

  const [days, setDays] = useState([]); // last 7 days data

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const q = query(collection(db, "dailyStats"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => d.data());

      // take last 7 days in order
      const last7 = [];
      for (let i = -6; i <= 0; i++) {
        const key = dateKeyFromOffset(i);
        const found = list.find((x) => x.dateKey === key);
        last7.push(
          found || {
            dateKey: key,
            score: 0,
            completed: 0,
            failed: 0,
            postponed: 0,
            streak: 0,
          }
        );
      }

      setDays(last7);
    };

    load();
  }, [user]);

  const summary = useMemo(() => {
    if (days.length === 0) return null;

    const totalScore = days.reduce((a, b) => a + (b.score || 0), 0);
    const completed = days.reduce((a, b) => a + (b.completed || 0), 0);
    const failed = days.reduce((a, b) => a + (b.failed || 0), 0);
    const postponed = days.reduce((a, b) => a + (b.postponed || 0), 0);

    const best = [...days].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    const worst = [...days].sort((a, b) => (a.score || 0) - (b.score || 0))[0];

    const currentStreak = days[days.length - 1]?.streak || 0;

    return { totalScore, completed, failed, postponed, best, worst, currentStreak };
  }, [days]);

  const maxScore = useMemo(() => {
    return Math.max(10, ...days.map((d) => d.score || 0));
  }, [days]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl font-bold">📊 Stats</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Discipline becomes visible when measured.
            </p>
          </div>
          <span className="badge">Last 7 Days</span>
        </div>
      </div>

      <ScoreHeatmap />


      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-5">
            <p className="text-xs text-zinc-400">Weekly Score</p>
            <p className="text-3xl font-bold mt-2">{summary.totalScore}</p>
          </div>

          <div className="card p-5">
            <p className="text-xs text-zinc-400">Completed</p>
            <p className="text-3xl font-bold mt-2">✅ {summary.completed}</p>
          </div>

          <div className="card p-5">
            <p className="text-xs text-zinc-400">Postponed</p>
            <p className="text-3xl font-bold mt-2">↩️ {summary.postponed}</p>
          </div>

          <div className="card p-5">
            <p className="text-xs text-zinc-400">Streak</p>
            <p className="text-3xl font-bold mt-2">🔥 {summary.currentStreak}</p>
          </div>
        </div>
      )}

      {/* Score Graph */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">🏆 Score Graph</h3>
          <span className="badge">Weekly</span>
        </div>

        <div className="grid grid-cols-7 gap-3 items-end h-[180px]">
          {days.map((d) => {
            const h = Math.max(4, Math.round(((d.score || 0) / maxScore) * 160));
            return (
              <div key={d.dateKey} className="flex flex-col items-center gap-2">
                <div
                  className="w-full rounded-2xl border border-white/10 bg-white/10 hover:bg-white/20 transition"
                  style={{ height: `${h}px` }}
                  title={`${d.dateKey} score: ${d.score || 0}`}
                />
                <div className="text-[10px] text-zinc-400 font-mono">
                  {d.dateKey.slice(5)}
                </div>
                <div className="text-[11px] font-semibold">{d.score || 0}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Best / Worst */}
      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="font-semibold text-lg mb-2">✅ Best Day</h3>
            <p className="text-sm text-zinc-300">
              {summary.best.dateKey} — Score{" "}
              <span className="font-bold text-white">{summary.best.score}</span>
            </p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-lg mb-2">⚠️ Worst Day</h3>
            <p className="text-sm text-zinc-300">
              {summary.worst.dateKey} — Score{" "}
              <span className="font-bold text-white">{summary.worst.score}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
