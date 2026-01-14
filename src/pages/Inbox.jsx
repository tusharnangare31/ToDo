import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

export default function Inbox() {
  const user = auth.currentUser;

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleTask, setScheduleTask] = useState(null);
  const [scheduleDate, setScheduleDate] = useState("");

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // ✅ Inbox tasks = dueDate empty
      const inbox = list
        .filter((t) => !t.dueDate && t.status !== "done")
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      setTasks(inbox);
    });

    return () => unsub();
  }, [user]);

  const addInboxTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    await addDoc(collection(db, "tasks"), {
      uid: user.uid,
      title: title.trim(),
      dueDate: "",
      startTime: "",
      endTime: "",
      type: "personal",
      priority: "medium",
      difficulty: "normal",
      status: "pending",
      postponeCount: 0,
      completedAt: null,
      createdAt: Date.now(),
    });

    setTitle("");
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const completeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      status: "done",
      completedAt: Date.now(),
    });
  };

  const openSchedule = (task) => {
    setScheduleTask(task);
    setScheduleDate("");
    setScheduleOpen(true);
  };

  const scheduleNow = async () => {
    if (!scheduleTask) return;
    if (!scheduleDate) return alert("Pick a date first");

    await updateDoc(doc(db, "tasks", scheduleTask.id), {
      dueDate: scheduleDate,
    });

    setScheduleOpen(false);
    setScheduleTask(null);
    setScheduleDate("");
  };

  const count = useMemo(() => tasks.length, [tasks]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold">📥 Inbox</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Capture everything. Decide later. Win daily.
            </p>
          </div>
          <span className="badge">{count} unscheduled</span>
        </div>
      </div>

      {/* Quick Add */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">➕ Quick Capture</h3>
          <span className="badge">no date</span>
        </div>

        <form onSubmit={addInboxTask} className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="Write task and press Enter..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="btn-primary w-[140px]">Add</button>
        </form>
      </div>

      {/* Inbox List */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Unscheduled Tasks</h3>
          <span className="badge">{tasks.length}</span>
        </div>

        {tasks.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Inbox is empty. That means your mind is clear.
          </p>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{t.title}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      📥 Inbox • created:{" "}
                      {t.createdAt ? new Date(t.createdAt).toLocaleString() : "-"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      className="px-3 py-2 rounded-2xl border border-white/10 bg-white text-black hover:opacity-90 text-sm font-semibold transition"
                      onClick={() => openSchedule(t)}
                    >
                      📅 Schedule
                    </button>

                    <button className="btn-ghost" onClick={() => completeTask(t.id)}>
                      ✅ Done
                    </button>

                    <button
                      className="px-3 py-2 rounded-2xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-sm font-semibold transition"
                      onClick={() => {
                        const ok = confirm("Delete this task?");
                        if (ok) deleteTask(t.id);
                      }}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Popup */}
      {scheduleOpen && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center px-3"
          onClick={() => setScheduleOpen(false)}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          <div
            className="relative w-full max-w-lg card p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="text-lg font-semibold">📅 Schedule Task</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  {scheduleTask?.title}
                </p>
              </div>

              <button className="btn-ghost" onClick={() => setScheduleOpen(false)}>
                ✕ Close
              </button>
            </div>

            <input
              type="date"
              className="input"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />

            <button className="btn-primary w-full mt-4" onClick={scheduleNow}>
              ✅ Schedule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
