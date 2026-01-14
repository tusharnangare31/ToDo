import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function tomorrowKey() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return dateKey(t);
}

export default function PlanTomorrow() {
  const user = auth.currentUser;

  const [tasks, setTasks] = useState([]);
  const [note, setNote] = useState("");

  const tomorrow = tomorrowKey();

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(list);
    });

    return () => unsub();
  }, [user]);

  // Inbox tasks
  const inboxTasks = useMemo(() => {
    return tasks
      .filter((t) => !t.dueDate && t.status !== "done")
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [tasks]);

  // Tomorrow tasks
  const tomorrowTasks = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate === tomorrow && t.status !== "done")
      .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  }, [tasks, tomorrow]);

  const scheduleTask = async (taskId, selectedDate) => {
    await updateDoc(doc(db, "tasks", taskId), {
      dueDate: selectedDate,
    });
  };

  const toggleTop3 = async (task) => {
    await updateDoc(doc(db, "tasks", task.id), {
      isTop3: !task.isTop3,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl font-bold">🌙 Plan Tomorrow</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Tomorrow date: <span className="font-mono text-zinc-200">{tomorrow}</span>
            </p>
          </div>
          <span className="badge">Night Mode Ritual</span>
        </div>
      </div>

      {/* Inbox */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">📥 Inbox → Schedule</h3>
          <span className="badge">{inboxTasks.length} inbox</span>
        </div>

        {inboxTasks.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Inbox is clean. Your mind will sleep peacefully.
          </p>
        ) : (
          <div className="space-y-3">
            {inboxTasks.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-3xl border border-white/10 bg-white/5"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{t.title}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      📥 Inbox (no date)
                    </p>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <button
                      className="btn-ghost"
                      onClick={() => scheduleTask(t.id, tomorrow)}
                    >
                      📅 Schedule Tomorrow
                    </button>

                    <button
                      className="btn-ghost"
                      onClick={() => scheduleTask(t.id, "")}
                    >
                      Keep Inbox
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tomorrow Plan */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">✅ Tomorrow Plan</h3>
          <span className="badge">{tomorrowTasks.length} scheduled</span>
        </div>

        {tomorrowTasks.length === 0 ? (
          <p className="text-sm text-zinc-400">
            No tasks scheduled for tomorrow. Add at least 3.
          </p>
        ) : (
          <div className="space-y-3">
            {tomorrowTasks.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">
                      {t.title}
                      {t.isTop3 && (
                        <span className="ml-2 text-[10px] px-2 py-1 rounded-full bg-white text-black">
                          TOP 3
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {t.startTime ? `⏰ ${t.startTime}` : "⏰ no time"}{" "}
                      {t.endTime ? `→ ${t.endTime}` : ""}
                    </p>

                    <div className="mt-2 flex gap-2 flex-wrap">
                      <span className="badge">#{t.type}</span>
                      <span className="badge">{t.priority}</span>
                      <span className="badge">{t.status}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      className={t.isTop3 ? "btn-primary" : "btn-ghost"}
                      onClick={() => toggleTop3(t)}
                    >
                      ⭐ Toggle Top 3
                    </button>

                    <button
                      className="btn-ghost"
                      onClick={() => scheduleTask(t.id, "")}
                    >
                      ↩️ Move back to Inbox
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reflection */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">🧠 One Lesson Today</h3>
          <span className="badge">optional</span>
        </div>

        <textarea
          className="input min-h-[120px]"
          placeholder="Write 1 lesson from today (why you delayed / what worked)..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <p className="text-xs text-zinc-400 mt-2">
          Later we’ll save this into Firestore as daily journal.
        </p>
      </div>
    </div>
  );
}
