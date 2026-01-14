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
import { useSearchParams } from "react-router-dom";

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

const priorityRank = { high: 3, medium: 2, low: 1 };

export default function Today() {
  const user = auth.currentUser;
  const today = todayKey();

  const [searchParams] = useSearchParams();
  const activeTaskId = searchParams.get("task");
  const shouldAutoFocus = searchParams.get("focus") === "1";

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
      const todayTasks = list.filter((t) => t?.dueDate === today && t.status !== "done");
      setTasks(todayTasks);
    });

    return () => unsub();
  }, [user, today]);

  // ✅ Auto start focus when coming from Start button
  useEffect(() => {
    if (!shouldAutoFocus) return;
    setTimeLeft(focusMin * 60);
    setRunning(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoFocus]);

  // Timer tick
  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          alert("✅ Focus session complete!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running]);

  const activeTask = useMemo(() => {
    if (!activeTaskId) return null;
    return tasks.find((t) => t.id === activeTaskId) || null;
  }, [tasks, activeTaskId]);

  const grouped = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => {
      const pa = priorityRank[a.priority] || 0;
      const pb = priorityRank[b.priority] || 0;
      if (pb !== pa) return pb - pa;
      return (a.startTime || "").localeCompare(b.startTime || "");
    });

    return {
      Morning: sorted.filter((t) => {
        if (!t.startTime) return true;
        return Number(t.startTime.split(":")[0]) < 12;
      }),
      Afternoon: sorted.filter((t) => {
        if (!t.startTime) return false;
        const h = Number(t.startTime.split(":")[0]);
        return h >= 12 && h < 17;
      }),
      Evening: sorted.filter((t) => {
        if (!t.startTime) return false;
        const h = Number(t.startTime.split(":")[0]);
        return h >= 17 && h < 21;
      }),
      Night: sorted.filter((t) => {
        if (!t.startTime) return false;
        return Number(t.startTime.split(":")[0]) >= 21;
      }),
    };
  }, [tasks]);

  // Actions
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
              {today} • Execute like a warrior.
            </p>
          </div>
          <span className="badge">{tasks.length} pending</span>
        </div>
      </div>

      {/* ✅ Active Mission */}
      {activeTask && (
        <div className="card p-5 border border-white/20 bg-white/10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">🎯 Active Mission</h3>
              <p className="text-sm text-zinc-200 mt-2 font-semibold">
                {activeTask.title}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                {activeTask.startTime ? `⏰ ${activeTask.startTime}` : "⏰ No time"}{" "}
                {activeTask.endTime ? `→ ${activeTask.endTime}` : ""}
              </p>
            </div>

            <span className="badge">DOING</span>
          </div>
        </div>
      )}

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
                {list.map((t) => {
                  const isActive = activeTaskId === t.id;

                  return (
                    <div
                      key={t.id}
                      className={[
                        "p-4 rounded-3xl border transition",
                        isActive
                          ? "border-white bg-white text-black"
                          : "border-white/10 bg-white/5 hover:bg-white/10",
                      ].join(" ")}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">
                            {t.title} {isActive ? "🎯" : ""}
                          </p>
                          <p
                            className={[
                              "text-xs mt-1",
                              isActive ? "text-black/70" : "text-zinc-400",
                            ].join(" ")}
                          >
                            {t.startTime ? `⏰ ${t.startTime}` : "⏰ no time"}{" "}
                            {t.endTime ? `→ ${t.endTime}` : ""}
                          </p>
                          <div className="mt-2 flex gap-2 flex-wrap">
                            <span className={isActive ? "badge bg-black/10 text-black" : "badge"}>
                              #{t.type}
                            </span>
                            <span className={isActive ? "badge bg-black/10 text-black" : "badge"}>
                              {t.priority}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            className={
                              isActive
                                ? "px-3 py-2 rounded-2xl border border-black/10 bg-black text-white text-sm font-semibold transition"
                                : "px-3 py-2 rounded-2xl border border-white/10 bg-white text-black hover:opacity-90 text-sm font-semibold transition"
                            }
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
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
