import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

function tomorrowKey() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function badgeClass(value) {
  return "badge";
}

export default function Tasks() {
  const user = auth.currentUser;

  const [tasks, setTasks] = useState([]);

  // UI states
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [type, setType] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest | priority

  // ✅ Fetch tasks
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(list);
    });

    return () => unsub();
  }, [user]);

  // ✅ Actions
  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const completeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      status: "done",
      completedAt: Date.now(),
    });
  };

  const postponeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      dueDate: tomorrowKey(),
      status: "pending",
      postponeCount: 1,
    });
  };

  const failTask = async (id) => {
    const reason = prompt("Why did you fail this task?");
    if (reason === null) return;

    await updateDoc(doc(db, "tasks", id), {
      status: "failed",
      failedAt: Date.now(),
      failedReason: reason || "No reason",
    });
  };

  // ✅ Filter + sort
  const filtered = useMemo(() => {
    let list = [...tasks];

    if (search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter((t) => (t.title || "").toLowerCase().includes(s));
    }

    if (status !== "all") list = list.filter((t) => t.status === status);
    if (priority !== "all") list = list.filter((t) => t.priority === priority);
    if (type !== "all") list = list.filter((t) => t.type === type);

    if (sortBy === "newest") {
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (sortBy === "oldest") {
      list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    } else if (sortBy === "priority") {
      const rank = { high: 3, medium: 2, low: 1 };
      list.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    }

    return list;
  }, [tasks, search, status, priority, type, sortBy]);

  const counts = useMemo(() => {
    const c = { all: tasks.length, pending: 0, done: 0, failed: 0 };
    for (const t of tasks) {
      if (t.status === "pending") c.pending++;
      if (t.status === "done") c.done++;
      if (t.status === "failed") c.failed++;
    }
    return c;
  }, [tasks]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">✅ Tasks</h2>
            <p className="text-sm text-zinc-400 mt-2">
              Search. Filter. Execute. No more “tomorrow”.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="badge">All: {counts.all}</span>
            <span className="badge">Pending: {counts.pending}</span>
            <span className="badge">Done: {counts.done}</span>
            <span className="badge">Failed: {counts.failed}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <input
              className="input w-full"
              placeholder="🔍 Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="lg:col-span-2">
            <select
              className="select w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All status</option>
              <option value="pending">Pending</option>
              <option value="done">Done</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              className="select w-full"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="all">All priority</option>
              <option value="high">🔥 High</option>
              <option value="medium">⚡ Medium</option>
              <option value="low">🌙 Low</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              className="select w-full"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">All type</option>
              <option value="study">Study</option>
              <option value="work">Work</option>
              <option value="health">Health</option>
              <option value="personal">Personal</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              className="select w-full"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="priority">Sort: Priority</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-xs text-zinc-400">
          Showing <span className="text-white font-semibold">{filtered.length}</span>{" "}
          tasks
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card p-6">
            <p className="text-sm text-zinc-400">
              No tasks found. Try clearing filters.
            </p>
          </div>
        ) : (
          filtered.map((t) => (
            <div
              key={t.id}
              className="card p-5 flex items-start justify-between gap-4 flex-wrap"
            >
              {/* Left */}
              <div className="min-w-[240px] flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-lg">{t.title}</p>
                  <span className={badgeClass()}>{t.status}</span>
                  <span className={badgeClass()}>{t.priority}</span>
                  <span className={badgeClass()}>#{t.type}</span>
                </div>

                <div className="mt-2 text-xs text-zinc-400 flex flex-wrap gap-3">
                  <span>📅 {t.dueDate || "No date"}</span>
                  <span>
                    ⏰ {t.startTime ? t.startTime : "No time"}
                    {t.endTime ? ` → ${t.endTime}` : ""}
                  </span>
                  {t.difficulty && <span>🏋️ {t.difficulty}</span>}
                </div>

                {t.failedReason && (
                  <div className="mt-3 text-xs text-red-200 bg-red-500/10 border border-red-500/20 rounded-2xl p-3">
                    <b>Failed reason:</b> {t.failedReason}
                  </div>
                )}
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                {t.status !== "done" && (
                  <button className="btn-primary" onClick={() => completeTask(t.id)}>
                    ✅ Done
                  </button>
                )}

                {t.status === "pending" && (
                  <button className="btn-ghost" onClick={() => postponeTask(t.id)}>
                    ⏳ Postpone
                  </button>
                )}

                {t.status !== "failed" && t.status !== "done" && (
                  <button className="btn-ghost" onClick={() => failTask(t.id)}>
                    ❌ Fail
                  </button>
                )}

                <button className="btn-ghost" onClick={() => deleteTask(t.id)}>
                  🗑 Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
