import React, { useMemo, useState } from "react";
import { useSettings } from "../contexts/SettingsContext";

export default function TaskList({
  tasks = [],
  onDelete,
  onComplete,
  onPostpone,
  onFail,
  onStart,
  onEdit,
}) {
  const { settings } = useSettings();
  const commitmentMode = settings.commitmentMode;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | pending | doing | done | failed

  const filtered = useMemo(() => {
    let list = [...tasks];

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => (t.title || "").toLowerCase().includes(q));
    }

    if (filter !== "all") {
      list = list.filter((t) => (t.status || "pending") === filter);
    }

    const order = { doing: 0, pending: 1, done: 2, failed: 3 };
    list.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));

    return list;
  }, [tasks, search, filter]);

  return (
    <div className="card p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-lg">Task List</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Learn with intent — revision is practice, not reading.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge">{commitmentMode ? "🛡 Commitment ON" : "Commitment OFF"}</span>
          <span className="badge">{filtered.length} tasks</span>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4">
        <input
          className="input sm:col-span-8"
          placeholder="Search task..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select sm:col-span-4"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-400">No tasks found.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => {
            const status = t.status || "pending";
            const locked = !!t.locked;
            const doing = status === "doing";
            const done = status === "done";
            const failed = status === "failed";

            return (
              <div
                key={t.id}
                className={[
                  "task-card",
                  done
                    ? "opacity-70 bg-white/5 border-white/10"
                    : failed
                    ? "border-red-500/30 bg-red-500/10"
                    : locked
                    ? "border-white/25 bg-white/10"
                    : "",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left */}
                  <div className="min-w-0">
                    <p className="font-semibold truncate flex items-center gap-2">
                      {t.title}

                      {locked && (
                        <span className="text-[10px] px-2 py-1 rounded-full bg-white text-black">
                          🔒 LOCKED
                        </span>
                      )}

                      {doing && (
                        <span className="text-[10px] px-2 py-1 rounded-full bg-white/10 border border-white/10">
                          DOING
                        </span>
                      )}
                    </p>

                    <p className="text-xs text-zinc-400 mt-1">
                      {t.dueDate ? `📅 ${t.dueDate}` : "📥 Inbox"}{" "}
                      {t.startTime ? `• ⏰ ${t.startTime}` : ""}
                      {t.endTime ? ` → ${t.endTime}` : ""}
                    </p>

                    <div className="mt-2 flex gap-2 flex-wrap">
                      <span className="badge">#{t.type || "type"}</span>
                      <span className="badge">{t.priority || "medium"}</span>
                      <span className="badge">{t.difficulty || "normal"}</span>

                      {/* ✅ Learning badges */}
                      {t.learningMode && (
                        <span className="badge">
                          {t.learningMode === "revision" ? "🔁 Revision" : "🌱 New"}
                        </span>
                      )}
                      {t.learningMode === "revision" && t.revisionBlock && (
                        <span className="badge">🎯 {t.revisionBlock}</span>
                      )}
                      {t.topic && <span className="badge">📌 {t.topic}</span>}
                    </div>

                    {t.startedAt && (
                      <p className="text-xs text-zinc-400 mt-2">
                        ▶ Started: {new Date(t.startedAt).toLocaleString()}
                      </p>
                    )}

                    {failed && t.failedReason && (
                      <p className="text-xs text-red-200 mt-2">
                        ❌ Reason: {t.failedReason}
                      </p>
                    )}
                  </div>

                  {/* Right buttons */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {/* Start */}
                    {!done && !failed && !locked && (
                      <button
                        className="px-3 py-2 rounded-2xl border border-white/10 bg-white text-black hover:opacity-90 text-sm font-semibold transition"
                        onClick={() => onStart(t.id)}
                      >
                        ▶ Start
                      </button>
                    )}

                    <button className="btn-ghost" onClick={() => onEdit?.(t)}>
                      ✏️ Edit
                    </button>

                    {!done && !failed && (
                      <>
                        <button className="btn-ghost" onClick={() => onComplete(t.id)}>
                          ✅ Done
                        </button>

                        <button className="btn-ghost" onClick={() => onPostpone(t.id)}>
                          ↩️ Postpone
                        </button>

                        <button
                          className="px-3 py-2 rounded-2xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-sm font-semibold transition"
                          onClick={() => {
                            const reason = prompt("Why did you fail this task?");
                            if (reason === null) return;
                            onFail(t.id, reason);
                          }}
                        >
                          ❌ Fail
                        </button>
                      </>
                    )}

                    {/* Delete (blocked when locked + commitment mode) */}
                    <button
                      className={[
                        "px-3 py-2 rounded-2xl text-sm font-semibold transition",
                        locked && commitmentMode
                          ? "border border-white/10 bg-white/5 text-zinc-500 cursor-not-allowed"
                          : "border border-red-500/20 bg-red-500/10 hover:bg-red-500/20",
                      ].join(" ")}
                      onClick={() => {
                        if (locked && commitmentMode) {
                          alert("🛡 Commitment Mode ON: locked tasks can't be deleted.");
                          return;
                        }
                        const ok = confirm("Delete this task permanently?");
                        if (ok) onDelete(t.id);
                      }}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
