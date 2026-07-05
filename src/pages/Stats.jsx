import React, { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { dateKeyFromOffset } from "../utils/dateUtils";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { getDailyScores, getStreak } from "../utils/stats";
import ScoreHeatmap from "../components/ScoreHeatmap";
import DailyScore from "../components/DailyScore";
import { useSEO } from "../hooks/useSEO";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export default function Stats() {
  const { user } = useAuth();

  const [range, setRange] = useState(14);
  const [days, setDays] = useState([]);
  const [loading, setLoading] = useState(false); // ✅ no loading screen on start

  useSEO({
    title: "Stats",
    description: "Track your discipline score, streaks, and performance history."
  });

  useEffect(() => {
    if (!user) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    const q = query(
      collection(db, "dailyStats"),
      where("uid", "==", user.uid),
      orderBy("dateKey", "desc"),
      limit(180)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data());

        // Build last N days in order old->new
        const lastN = [];
        for (let i = -(range - 1); i <= 0; i++) {
          const key = dateKeyFromOffset(i);
          const found = list.find((x) => x.dateKey === key);

          lastN.push(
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

        setDays(lastN);
        setLoading(false);
      },
      (err) => {
        console.log("Stats snapshot error:", err);
        setDays([]);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user, range]);

  const summary = useMemo(() => {
    if (!days.length) return null;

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
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">📊 Stats & Analytics</h1>
            <p>What gets measured gets managed. Watch your discipline grow.</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="badge-accent">Range: {range} days</span>
            {loading && <span className="badge">Updating...</span>}
          </div>
        </div>
      </div>

      {/* Range Buttons */}
      <div className="section-card">
        <div className="flex items-center gap-3 flex-wrap">
          {[7, 14, 30, 90].map((n) => (
            <button
              key={n}
              onClick={() => setRange(n)}
              className={[
                range === n ? "btn-primary" : "btn-ghost",
                "w-24 h-10 flex items-center justify-center font-semibold text-sm",
              ].join(" ")}
            >
              {n} Days
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">🟩 Heatmap</h3>
          <span className="badge-accent">{range} days</span>
        </div>
        <ScoreHeatmap days={days} />
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="stat-label">Total Score</div>
            <div className="stat-value text-[var(--accent)]">{summary.totalScore}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value text-[var(--success)]">✅ {summary.completed}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Postponed</div>
            <div className="stat-value text-[var(--warn)]">↩️ {summary.postponed}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label flex justify-between items-center">
              <span>Streak</span>
              <span>🔥</span>
            </div>
            <div className="stat-value text-[var(--danger)]">{summary.currentStreak}</div>
          </div>
        </div>
      )}

      {/* Score Graph */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="section-title">🏆 Score Graph</h3>
          <span className="badge-accent">{range} days</span>
        </div>

        <div
          className="grid gap-3 items-end h-[220px]"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {days.map((d) => {
            const score = d.score || 0;
            const h = clamp(Math.round((score / maxScore) * 190), 6, 190);

            return (
              <div key={d.dateKey} className="flex flex-col items-center gap-2 group">
                <div
                  className={[
                    "w-full rounded-xl border border-[var(--border)] transition-all duration-300",
                    score > 0 ? "bg-[var(--accent)]/40 group-hover:bg-[var(--accent)]/60" : "bg-[var(--glass)] group-hover:bg-[var(--glass-hover)]",
                  ].join(" ")}
                  style={{ height: `${h}px` }}
                  title={`${d.dateKey} score: ${score}`}
                />
                <div className="text-[10px] text-[var(--text-muted)] font-mono">
                  {d.dateKey.slice(5)}
                </div>
                <div className="text-xs font-bold">{score}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Best / Worst */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="stat-card border-t-2 border-t-[var(--success)]">
            <h3 className="stat-label text-base mb-2 text-[var(--success)]">✅ Best Day</h3>
            <p className="text-sm font-medium text-[var(--text-muted)]">
              {summary.best.dateKey} — Score{" "}
              <span className="font-bold text-[var(--text-primary)] text-lg ml-1">{summary.best.score}</span>
            </p>
          </div>

          <div className="stat-card border-t-2 border-t-[var(--danger)]">
            <h3 className="stat-label text-base mb-2 text-[var(--danger)]">⚠️ Worst Day</h3>
            <p className="text-sm font-medium text-[var(--text-muted)]">
              {summary.worst.dateKey} — Score{" "}
              <span className="font-bold text-[var(--text-primary)] text-lg ml-1">{summary.worst.score}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
