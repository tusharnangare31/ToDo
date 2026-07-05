import React, { useEffect, useMemo, useState } from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import { todayKey, timeToMinutes, PRIORITY_RANK } from "../utils/dateUtils";
import ConfirmDialog from "../components/ConfirmDialog";
import { useSEO } from "../hooks/useSEO";

export default function Today() {
  const today = todayKey();
  const { tasks: allTasks } = useTasks();
  const { startTask: rawStart, completeTask: rawComplete, postponeTask: rawPostpone, failTask: rawFail } = useTaskActions();
  const toast = useToast();

  // Focus timer state
  const [focusMin, setFocusMin] = useState(25);
  const [running, setRunning] = useState(false);
  const [endTime, setEndTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // Fail dialog state
  const [failTaskState, setFailTaskState] = useState({ isOpen: false, id: null, reason: "" });

  useSEO({
    title: "Today",
    description: "Your focus for today. Decide once. Execute repeatedly."
  });

  // Filter today's tasks
  const tasks = useMemo(() => {
    return allTasks
      .filter((t) => t?.dueDate === today && t.status !== "done")
      .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  }, [allTasks, today]);

  // Timer tick
  useEffect(() => {
    if (!running || !endTime) return;

    const id = setInterval(() => {
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
      
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(id);
        setRunning(false);
        setEndTime(null);
        toast.success("Focus session complete! Take a short break.");
      }
    }, 500); // Check more frequently than 1s to feel responsive

    return () => clearInterval(id);
  }, [running, endTime, toast]);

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
      const pa = PRIORITY_RANK[a.priority] || 0;
      const pb = PRIORITY_RANK[b.priority] || 0;
      if (pb !== pa) return pb - pa;
      return (a.startTime || "").localeCompare(b.startTime || "");
    });

    const groups = { Morning: [], Afternoon: [], Evening: [], Night: [] };

    for (const t of sorted) {
      const st = t.startTime || "";
      const hour = st ? Number(st.split(":")[0]) : null;

      if (hour === null) groups.Night.push(t);
      else if (hour < 12) groups.Morning.push(t);
      else if (hour < 17) groups.Afternoon.push(t);
      else if (hour < 21) groups.Evening.push(t);
      else groups.Night.push(t);
    }

    return groups;
  }, [tasks]);

  // Only ONE doing task rule + auto focus
  const startTask = async (id) => {
    try {
      await rawStart(id, allTasks);
      setTimeLeft(focusMin * 60);
      setEndTime(Date.now() + focusMin * 60 * 1000);
      setRunning(true);
      toast.info("Task started — focus mode ON");
    } catch (err) {
      toast.error("Failed to start task");
      console.error(err);
    }
  };

  const completeTask = async (id) => {
    try {
      await rawComplete(id);
      toast.success("Task completed! 🎉");
    } catch (err) {
      toast.error("Failed to complete task");
      console.error(err);
    }
  };

  const postponeTask = async (id) => {
    try {
      await rawPostpone(id);
      toast.warn("Task postponed to tomorrow");
    } catch (err) {
      toast.error("Failed to postpone task");
      console.error(err);
    }
  };

  const failTask = (id) => {
    setFailTaskState({ isOpen: true, id, reason: "" });
  };

  const handleConfirmFail = async () => {
    const { id, reason } = failTaskState;
    setFailTaskState({ isOpen: false, id: null, reason: "" });
    try {
      await rawFail(id, reason || "No reason");
      toast.error("Task marked as failed");
    } catch (err) {
      toast.error("Failed to update task");
      console.error(err);
    }
  };

  const startFocus = () => {
    setTimeLeft(focusMin * 60);
    setEndTime(Date.now() + focusMin * 60 * 1000);
    setRunning(true);
    toast.info(`Focus timer started — ${focusMin} minutes`);
  };

  const stopFocus = () => {
    setRunning(false);
    setEndTime(null);
    toast.info("Focus timer paused");
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">☀️ Today</h1>
            <p>
              {today} • Decide once. Execute repeatedly.
            </p>
          </div>
          <span className="badge-accent">{tasks.length} tasks pending</span>
        </div>
      </div>

      {/* ✅ Active Mission */}
      {activeTask && (
        <div className="section-card border-[var(--accent-border)] bg-[var(--accent-dim)]">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h3 className="section-title text-[var(--accent)] mb-2">🎯 Active Mission</h3>
              <p className="text-xl font-bold">{activeTask.title}</p>
              <p className="text-xs text-[var(--accent)]/80 mt-1 font-medium">
                {activeTask.learningMode === "revision" ? "🔁 Revision" : "🌱 New Topic"}
                {activeTask.revisionBlock ? ` • 🎯 ${activeTask.revisionBlock}` : ""}
                {activeTask.topic ? ` • 📌 ${activeTask.topic}` : ""}
              </p>
            </div>

            <span className="badge-accent animate-pulse-glow">DOING</span>
          </div>
        </div>
      )}

      {/* ✅ Next Task */}
      <div className="section-card">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="section-title mb-2">➡️ Next Task</h3>
            <p className="text-xs text-zinc-400">
              Don’t think again. Just press Start Next.
            </p>
          </div>
          <span className="badge">auto</span>
        </div>

        {!nextTask ? (
          <div className="empty-state py-8">
            <span className="empty-state-icon">🎉</span>
            <p className="empty-state-text">No pending tasks. You are free.</p>
          </div>
        ) : (
          <div className="mt-4 task-card flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-bold text-base truncate">{nextTask.title}</p>
              <p className="text-xs text-zinc-400 mt-1 font-medium">
                {nextTask.learningMode === "revision" ? "🔁 Revision" : "🌱 New Topic"}
                {nextTask.revisionBlock ? ` • 🎯 ${nextTask.revisionBlock}` : ""}
                {nextTask.topic ? ` • 📌 ${nextTask.topic}` : ""}
                {nextTask.startTime ? ` • ⏰ ${nextTask.startTime}` : ""}
              </p>
            </div>

            <button className="btn-primary shrink-0" onClick={() => startTask(nextTask.id)}>
              ▶ Start
            </button>
          </div>
        )}
      </div>

      {/* Focus Timer */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">🎧 Focus Timer</h3>
          <span className="badge-accent">{focusMin} min</span>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <select
            className="select w-32"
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
            <button className="btn-danger" onClick={stopFocus}>
              ⏸ Stop
            </button>
          )}

          <div className="flex-1 flex justify-end">
            <span className="text-3xl font-bold tracking-tighter" style={{ color: running ? 'var(--accent)' : 'var(--text-primary)' }}>
              {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
              {String(timeLeft % 60).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="section-title">🗓️ Today Timeline</h3>
          <span className="badge">time-block</span>
        </div>

        {Object.entries(grouped).map(([label, list]) => (
          <div key={label} className="mb-6 last:mb-0">
            <div className="flex items-center justify-between mb-3">
              <p className="font-bold text-sm tracking-wide">{label}</p>
              <span className="badge-accent">{list.length}</span>
            </div>

            {list.length === 0 ? (
              <div className="empty-state py-4 border border-dashed border-[var(--border)] rounded-2xl">
                <p className="text-xs text-[var(--text-muted)]">No tasks in {label.toLowerCase()}.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {list.map((t) => (
                  <div key={t.id} className="task-card">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-bold text-base">{t.title}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1.5 font-medium">
                          {t.startTime ? `⏰ ${t.startTime}` : "⏰ No time"}{" "}
                          {t.endTime ? `→ ${t.endTime}` : ""}
                        </p>

                        <div className="mt-2.5 flex gap-2 flex-wrap">
                          <span className="badge">#{t.type}</span>
                          <span className={t.priority === 'high' ? 'badge-danger' : t.priority === 'medium' ? 'badge-warn' : 'badge'}>
                            {t.priority}
                          </span>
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

                      <div className="flex flex-col gap-2 shrink-0 w-28">
                        {(t.status || "pending") === "pending" && (
                          <button className="btn-primary" onClick={() => startTask(t.id)}>
                            ▶ Start
                          </button>
                        )}

                        <button className="btn-success" onClick={() => completeTask(t.id)}>
                          ✅ Done
                        </button>

                        <button className="btn-ghost" onClick={() => postponeTask(t.id)}>
                          ↩️ Postpone
                        </button>

                        <button className="btn-danger" onClick={() => failTask(t.id)}>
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

      <ConfirmDialog
        isOpen={failTaskState.isOpen}
        title="Fail Task"
        message="Why are you failing this task? Be honest with yourself."
        confirmText="Mark as Failed"
        isDanger={true}
        showInput={true}
        inputPlaceholder="Reason for failure..."
        inputValue={failTaskState.reason}
        onInputChange={(val) => setFailTaskState(prev => ({ ...prev, reason: val }))}
        onConfirm={handleConfirmFail}
        onCancel={() => setFailTaskState({ isOpen: false, id: null, reason: "" })}
      />
    </div>
  );
}
