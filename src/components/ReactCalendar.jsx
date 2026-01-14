import React, { useMemo, useState } from "react";

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const priorityRank = { high: 3, medium: 2, low: 1 };

function dotClass(priority) {
  if (priority === "high") return "bg-white";
  if (priority === "medium") return "bg-white/70";
  return "bg-white/40";
}

export default function ReactCalendar({ tasks = [], onQuickAdd }) {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  // ✅ POPUP state
  const [openPopup, setOpenPopup] = useState(false);

  // popup inputs
  const [queryText, setQueryText] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickPriority, setQuickPriority] = useState("medium");
  const [quickType, setQuickType] = useState("study");

  // ✅ tasks grouped by date (sorted)
  const tasksByDate = useMemo(() => {
    const map = {};
    for (const t of tasks) {
      if (!t?.dueDate) continue;
      if (!map[t.dueDate]) map[t.dueDate] = [];
      map[t.dueDate].push(t);
    }
    Object.keys(map).forEach((key) => {
      map[key] = map[key].sort(
        (a, b) => (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0)
      );
    });
    return map;
  }, [tasks]);

  // ✅ calendar grid
  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);

    const startPadding = start.getDay(); // Sun=0
    const totalDays = end.getDate();

    const grid = [];
    for (let i = 0; i < startPadding; i++) grid.push(null);
    for (let d = 1; d <= totalDays; d++) {
      grid.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
    }
    while (grid.length % 7 !== 0) grid.push(null);

    return grid;
  }, [currentMonth]);

  const selectedKey = formatDateKey(selectedDate);

  const monthTitle = currentMonth.toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const selectedTasks = useMemo(() => {
    const base = tasksByDate[selectedKey] || [];
    const q = queryText.trim().toLowerCase();
    if (!q) return base;
    return base.filter((t) => (t.title || "").toLowerCase().includes(q));
  }, [tasksByDate, selectedKey, queryText]);

  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(now);
    setSelectedDate(now);
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setOpenPopup(true);
    setQueryText("");
    setQuickTitle("");
  };

  const handleQuickAdd = async () => {
    if (!onQuickAdd) {
      alert("Quick Add needs onQuickAdd prop (Dashboard must pass addTask).");
      return;
    }

    const title = quickTitle.trim();
    if (!title) return;

    await onQuickAdd({
      title,
      dueDate: selectedKey,
      priority: quickPriority,
      type: quickType,
      difficulty: "normal",
      status: "pending",
      startTime: "",
      endTime: "",
      postponeCount: 0,
      completedAt: null,
    });

    setQuickTitle("");
  };

  return (
    <div className="card p-5 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            📅 Calendar <span className="badge">React Built</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">Click a date to open popup</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-start sm:justify-end">
          <button className="btn-ghost" onClick={handleToday}>
            Today
          </button>

          <button
            className="btn-ghost"
            onClick={() =>
              setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
            }
          >
            ◀
          </button>

          <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold">
            {monthTitle}
          </div>

          <button
            className="btn-ghost"
            onClick={() =>
              setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
            }
          >
            ▶
          </button>
        </div>
      </div>

      {/* Week Header */}
      <div className="grid grid-cols-7 text-[11px] text-zinc-400 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((date, idx) => {
          if (!date) {
            return (
              <div key={idx} className="h-[92px] rounded-2xl border border-white/5 bg-white/0" />
            );
          }

          const key = formatDateKey(date);
          const dayTasks = tasksByDate[key] || [];
          const count = dayTasks.length;

          const isToday = isSameDay(date, today);
          const selected = isSameDay(date, selectedDate);

          return (
            <button
              key={idx}
              onClick={() => handleDateClick(date)}
              className={[
                "h-[92px] rounded-2xl border text-left p-2 transition relative overflow-hidden",
                selected
                  ? "border-white bg-white text-black"
                  : "border-white/10 bg-white/5 hover:bg-white/10",
              ].join(" ")}
            >
              {isToday && !selected && (
                <div className="absolute inset-0 border border-white/25 rounded-2xl pointer-events-none" />
              )}

              <div className="flex items-start justify-between">
                <span className="text-sm font-semibold">{date.getDate()}</span>

                {count > 0 && (
                  <span
                    className={[
                      "text-[10px] px-2 py-1 rounded-full",
                      selected ? "bg-black/10" : "bg-white/10",
                    ].join(" ")}
                  >
                    {count}
                  </span>
                )}
              </div>

              {/* Priority dots */}
              {count > 0 && (
                <div className="mt-2 flex items-center gap-1">
                  {dayTasks.slice(0, 3).map((t, i) => (
                    <span
                      key={i}
                      className={[
                        "w-2 h-2 rounded-full",
                        selected ? "bg-black/35" : dotClass(t.priority),
                      ].join(" ")}
                      title={`${t.title} (${t.priority})`}
                    />
                  ))}

                  {count > 3 && (
                    <span className={selected ? "text-black/50 text-[10px]" : "text-white/50 text-[10px]"}>
                      +{count - 3}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* ✅ POPUP MODAL */}
      {openPopup && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center px-3"
          onClick={() => setOpenPopup(false)}
        >
          {/* overlay */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* modal */}
          <div
            className="relative w-full max-w-xl card p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h4 className="text-lg font-semibold">
                  Tasks on <span className="text-zinc-300 font-mono">{selectedKey}</span>
                </h4>
                <p className="text-xs text-zinc-400 mt-1">
                  {selectedTasks.length} task{selectedTasks.length !== 1 ? "s" : ""}
                </p>
              </div>

              <button className="btn-ghost" onClick={() => setOpenPopup(false)}>
                ✕ Close
              </button>
            </div>

            <input
              className="input"
              placeholder="Search tasks for this day..."
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
            />

            {/* Quick Add */}
            <div className="mt-4 p-4 rounded-3xl border border-white/10 bg-white/5">
              <p className="font-semibold mb-3">➕ Quick Add</p>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  className="input sm:col-span-6"
                  placeholder="Task title..."
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                />

                <select
                  className="select sm:col-span-3"
                  value={quickType}
                  onChange={(e) => setQuickType(e.target.value)}
                >
                  <option value="study">Study</option>
                  <option value="work">Work</option>
                  <option value="health">Health</option>
                  <option value="personal">Personal</option>
                </select>

                <select
                  className="select sm:col-span-3"
                  value={quickPriority}
                  onChange={(e) => setQuickPriority(e.target.value)}
                >
                  <option value="high">🔥 High</option>
                  <option value="medium">⚡ Medium</option>
                  <option value="low">🌙 Low</option>
                </select>

                <div className="sm:col-span-12">
                  <button className="btn-primary" onClick={handleQuickAdd}>
                    Add Task
                  </button>
                </div>
              </div>
            </div>

            {/* Tasks List */}
            <div className="mt-4 space-y-3 max-h-[320px] overflow-auto pr-1">
              {selectedTasks.length === 0 ? (
                <div className="p-4 rounded-3xl border border-white/10 bg-white/5 text-sm text-zinc-400">
                  No tasks on this day.
                </div>
              ) : (
                selectedTasks.map((t) => (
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
                      </div>

                      <span className="badge">
                        {t.priority === "high"
                          ? "🔥 High"
                          : t.priority === "medium"
                          ? "⚡ Medium"
                          : "🌙 Low"}
                      </span>
                    </div>

                    <div className="mt-3 flex gap-2 flex-wrap">
                      <span className="badge">#{t.type}</span>
                      <span className="badge">{t.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
