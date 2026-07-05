import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { doc, onSnapshot } from "firebase/firestore";
import { dailyDocId, todayKey, ensureDay } from "../utils/stats";

export default function DailyScore() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!user) return;

    const k = todayKey();
    ensureDay(user.uid, k);

    const ref = doc(db, "dailyStats", dailyDocId(user.uid, k));
    const unsub = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? snap.data() : null);
    }, (err) => {
      console.error("DailyScore snapshot error:", err);
    });

    return () => unsub();
  }, [user]);

  if (!data) return null;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold">🏆 Daily Score</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Discipline is measured — not imagined.
          </p>
        </div>

        <span className="badge">{data.dateKey}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Score</p>
          <p className="text-2xl font-bold mt-1">{data.score}</p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Streak</p>
          <p className="text-2xl font-bold mt-1">🔥 {data.streak}</p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Completed</p>
          <p className="text-2xl font-bold mt-1">✅ {data.completed}</p>
        </div>

        <div className="p-4 rounded-3xl border border-white/10 bg-white/5">
          <p className="text-xs text-zinc-400">Postponed</p>
          <p className="text-2xl font-bold mt-1">↩️ {data.postponed}</p>
        </div>
      </div>
    </div>
  );
}
