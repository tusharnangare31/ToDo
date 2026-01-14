import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function tomorrowKey() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function timeToMinutes(t) {
  if (!t) return 99999;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

const priorityRank = { high: 3, medium: 2, low: 1 };

export default function Today() {
  const user = auth.currentUser;
  const today = todayKey();

  const [tasks, setTasks] = useState([]);

  // Focus timer
  const [focusMin, setFocusMin] = useState(25);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // Load today tasks
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const todayTasks = list
        .filter((t) => t?.dueDate === today && t.status !== "done")
        .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
      setTasks(todayTasks);
    });

    return () => unsub();
  }, [user, today]);

  // Timer tick
  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          alert("✅ Focus complete!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running]);

  const activeTask = useMemo(() => {
    return tasks.find((t) => (t.status || "pending") === "doing") || null;
  }, [tasks]);

  const nextTask = useMemo(() => {
    const pending = tasks.filter((t) => (t.status || "pending") === "pending");

    pending.sort((a, b) => {
      const at = timeToMinutes(a.startTime);
      const bt = timeToMinutes(b.startTime);
      if (at !== bt) return at - bt;

      const pr = { high: 0, medium: 1, low: 2 };
      return (pr[a.priority] ?? 9) - (pr[b.priority] ?? 9);
    });

    return pending[0] || null;
  }, [tasks]);

  const grouped = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => {
      const pa = priorityRank[a.priority] || 0;
      const pb = priorityRank[b.priority] || 0;
      if (pb !== pa) return pb - pa;
      return (a.startTime || "").localeCompare(b.startTime || "");
    });

    const groups = { Morning: [], Afternoon: [], Evening: [], Night: [] };

    for (const t of sorted) {
      const st = t.startTime || "";
      const hour = st ? Number(st.split(":")[0]) : null;

      if (hour === null) groups.Morning.push(t);
      else if (hour < 12) groups.Morning.push(t);
      else if (hour < 17) groups.Afternoon.push(t);
      else if (hour < 21) groups.Evening.push(t);
      else groups.Night.push(t);
    }

    return groups;
  }, [tasks]);

  // ✅ Only ONE doing task rule + auto focus
  const startTask = async (id) => {
    // stop other doing tasks
    for (const t of tasks) {
      if (t.status === "doing" && t.id !== id) {
        await updateDoc(doc(db, "tasks", t.id), {
          status: "pending",
          locked: false,
        });
      }
    }

    await updateDoc(doc(db, "tasks", id), {
      status: "doing",
      locked: true,
      startedAt: Date.now(),
    });

    // start focus timer
    setTimeLeft(focusMin * 60);
    setRunning(true);
  };

  const completeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      status: "done",
      completedAt: Date.now(),
      locked: false,
    });
  };

  const postponeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      dueDate: tomorrowKey(),
      status: "pending",
      locked: false,
    });
  };

  const failTask = async (id) => {
    const reason = prompt("Why did you fail this task?");
    if (reason === null) return;

    await updateDoc(doc(db, "tasks", id), {
      status: "failed",
      failedAt: Date.now(),
      failedReason: reason || "No reason",
      locked: false,
    });
  };

  const startFocus = () => {
    setTimeLeft(focusMin * 60);
    setRunning(true);
  };

  const stopFocus = () => setRunning(false);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold">☀️ Today</h2>
            <p className="text-sm text-zinc-400 mt-1">
              {today} • Decide once. Execute repeatedly.
            </p>
          </div>
          <span className="badge">{tasks.length} tasks</span>
        </div>
      </div>

      {/* ✅ Active Mission */}
      {activeTask && (
        <div className="card p-5 border border-white/20 bg-white/10">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h3 className="text-lg font-semibold">🎯 Active Mission</h3>
              <p className="text-base font-semibold mt-2">{activeTask.title}</p>
              <p className="text-xs text-zinc-400 mt-1">
                {activeTask.learningMode === "revision" ? "🔁 Revision" : "🌱 New Topic"}
                {activeTask.revisionBlock ? ` • 🎯 ${activeTask.revisionBlock}` : ""}
                {activeTask.topic ? ` • 📌 ${activeTask.topic}` : ""}
              </p>
            </div>

            <span className="badge">DOING</span>
          </div>
        </div>
      )}

      {/* ✅ Next Task */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-lg font-semibold">➡️ Next Task</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Don’t think again. Just press Start Next.
            </p>
          </div>
          <span className="badge">auto</span>
        </div>

        {!nextTask ? (
          <p className="text-sm text-zinc-400 mt-3">
            No pending tasks. You are free.
          </p>
        ) : (
          <div className="mt-3 p-4 rounded-3xl border border-white/10 bg-white/5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold truncate">{nextTask.title}</p>
              <p className="text-xs text-zinc-400 mt-1">
                {nextTask.learningMode === "revision" ? "🔁 Revision" : "🌱 New Topic"}
                {nextTask.revisionBlock ? ` • 🎯 ${nextTask.revisionBlock}` : ""}
                {nextTask.topic ? ` • 📌 ${nextTask.topic}` : ""}
                {nextTask.startTime ? ` • ⏰ ${nextTask.startTime}` : ""}
              </p>
            </div>

            <button className="btn-primary shrink-0" onClick={() => startTask(nextTask.id)}>
              ▶ Start Next
            </button>
          </div>
        )}
      </div>

      {/* Focus Timer */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">🎧 Focus Timer</h3>
          <span className="badge">{focusMin} min</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            className="select"
            value={focusMin}
            onChange={(e) => setFocusMin(Number(e.target.value))}
            disabled={running}
          >
            <option value={15}>15 min</option>
            <option value={25}>25 min</option>
            <option value={45}>45 min</option>
            <option value={60}>60 min</option>
          </select>

          {!running ? (
            <button className="btn-primary" onClick={startFocus}>
              ▶ Start Focus
            </button>
          ) : (
            <button className="btn-ghost" onClick={stopFocus}>
              ⏸ Stop
            </button>
          )}

          <span className="badge">
            ⏳ {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
            {String(timeLeft % 60).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Timeline */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">🗓️ Today Timeline</h3>
          <span className="badge">time-block</span>
        </div>

        {Object.entries(grouped).map(([label, list]) => (
          <div key={label} className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold">{label}</p>
              <span className="badge">{list.length}</span>
            </div>

            {list.length === 0 ? (
              <div className="p-4 rounded-3xl border border-white/10 bg-white/5 text-sm text-zinc-400">
                No tasks in {label.toLowerCase()}.
              </div>
            ) : (
              <div className="space-y-3">
                {list.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{t.title}</p>
                        <p className="text-xs text-zinc-400 mt-1">
                          {t.startTime ? `⏰ ${t.startTime}` : "⏰ No time"}{" "}
                          {t.endTime ? `→ ${t.endTime}` : ""}
                        </p>

                        <div className="mt-2 flex gap-2 flex-wrap">
                          <span className="badge">#{t.type}</span>
                          <span className="badge">{t.priority}</span>
                          {t.learningMode && (
                            <span className="badge">
                              {t.learningMode === "revision" ? "🔁 Revision" : "🌱 New"}
                            </span>
                          )}
                          {t.learningMode === "revision" && t.revisionBlock && (
                            <span className="badge">🎯 {t.revisionBlock}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {(t.status || "pending") === "pending" && (
                          <button
                            className="btn-primary"
                            onClick={() => startTask(t.id)}
                          >
                            ▶ Start
                          </button>
                        )}

                        <button
                          className="px-3 py-2 rounded-2xl border border-white/10 bg-white text-black hover:opacity-90 text-sm font-semibold transition"
                          onClick={() => completeTask(t.id)}
                        >
                          ✅ Done
                        </button>

                        <button className="btn-ghost" onClick={() => postponeTask(t.id)}>
                          ↩️ Postpone
                        </button>

                        <button
                          className="px-3 py-2 rounded-2xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-sm font-semibold transition"
                          onClick={() => failTask(t.id)}
                        >
                          ❌ Fail
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
