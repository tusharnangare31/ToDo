import React, { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { tomorrowKey as getTomorrowKey } from "../utils/dateUtils";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useSEO } from "../hooks/useSEO";

export default function PlanTomorrow() {
  const { user } = useAuth();
  const toast = useToast();
  const { tasks: allTasks } = useTasks();
  const { updateTask } = useTaskActions();

  const [note, setNote] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);

  const tomorrow = getTomorrowKey();

  useSEO({
    title: "Plan Tomorrow",
    description: "Close the day properly. Schedule tasks and plan tomorrow."
  });

  // Load saved note for tomorrow
  useEffect(() => {
    if (!user) return;

    const loadNote = async () => {
      try {
        const ref = doc(db, "dailyNotes", `${user.uid}_${tomorrow}`);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setNote(snap.data().note || "");
        }
      } catch (err) { console.error(err);
        console.error("Failed to load note:", err);
      }
    };

    loadNote();
  }, [user, tomorrow]);

  // Save note to Firestore (debounced via button)
  const saveNote = async () => {
    if (!user) return;
    setNoteSaving(true);
    try {
      const ref = doc(db, "dailyNotes", `${user.uid}_${tomorrow}`);
      await setDoc(ref, {
        uid: user.uid,
        dateKey: tomorrow,
        note: note.trim(),
        updatedAt: Date.now(),
      }, { merge: true });
      toast.success("Reflection saved");
    } catch (err) { console.error(err);
      toast.error("Failed to save reflection");
    } finally {
      setNoteSaving(false);
    }
  };

  // Inbox tasks
  const inboxTasks = useMemo(() => {
    return allTasks
      .filter((t) => !t.dueDate && t.status !== "done")
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [allTasks]);

  // Tomorrow tasks
  const tomorrowTasks = useMemo(() => {
    return allTasks
      .filter((t) => t.dueDate === tomorrow && t.status !== "done")
      .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  }, [allTasks, tomorrow]);

  const scheduleTask = async (taskId, selectedDate) => {
    try {
      await updateTask(taskId, { dueDate: selectedDate });
      if (selectedDate === tomorrow) {
        toast.success("Task scheduled for tomorrow");
      } else if (!selectedDate) {
        toast.info("Task moved back to inbox");
      }
    } catch (err) { console.error(err);
      toast.error("Failed to schedule task");
    }
  };

  const toggleTop3 = async (task) => {
    if (!task.isTop3) {
      const currentTop3Count = tomorrowTasks.filter(t => t.isTop3).length;
      if (currentTop3Count >= 3) {
        toast.error("You can only have 3 Top tasks for tomorrow.");
        return;
      }
    }

    try {
      await updateTask(task.id, { isTop3: !task.isTop3 });
      toast.info(task.isTop3 ? "Removed from Top 3" : "Added to Top 3 ⭐");
    } catch (err) { console.error(err);
      toast.error("Failed to update task");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">🌙 Plan Tomorrow</h1>
            <p>Tomorrow date: <span className="font-mono text-[var(--accent)] ml-1">{tomorrow}</span></p>
          </div>
          <span className="badge-accent mt-2">Night Mode Ritual</span>
        </div>
      </div>

      {/* Inbox */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="section-title">📥 Inbox → Schedule</h3>
          <span className="badge-accent">{inboxTasks.length} inbox</span>
        </div>

        {inboxTasks.length === 0 ? (
          <div className="empty-state py-8">
            <span className="empty-state-icon">🌬️</span>
            <p className="empty-state-text">Inbox is clean. Your mind will sleep peacefully.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {inboxTasks.map((t) => (
              <div key={t.id} className="task-card flex items-start justify-between gap-4 flex-wrap group">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-lg text-[var(--text-primary)]">{t.title}</p>
                  <p className="text-xs font-medium text-[var(--text-muted)] mt-1.5">
                    📥 Inbox (no date)
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button className="btn-primary shadow-[0_0_15px_rgba(59,130,246,0.15)]" onClick={() => scheduleTask(t.id, tomorrow)}>
                    📅 Schedule Tomorrow
                  </button>
                  <button className="btn-ghost" onClick={() => scheduleTask(t.id, "")}>
                    Keep Inbox
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tomorrow Plan */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="section-title">✅ Tomorrow Plan</h3>
          <span className="badge-success">{tomorrowTasks.length} scheduled</span>
        </div>

        {tomorrowTasks.length === 0 ? (
          <div className="empty-state py-8">
            <span className="empty-state-icon">📋</span>
            <p className="empty-state-text">No tasks scheduled for tomorrow. Add at least 3.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tomorrowTasks.map((t) => (
              <div key={t.id} className="task-card flex items-start justify-between gap-4 flex-wrap group">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-lg text-[var(--text-primary)]">{t.title}</p>
                    {t.isTop3 && (
                      <span className="badge-accent animate-pulse-glow text-[10px]">
                        TOP 3
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[var(--text-muted)] mt-1.5">
                    <span className="text-base mr-1">⏰</span>
                    {t.startTime ? `${t.startTime}` : "no time"}{" "}
                    {t.endTime ? `→ ${t.endTime}` : ""}
                  </p>

                  <div className="mt-3 flex gap-2 flex-wrap">
                    <span className="badge">#{t.type}</span>
                    <span className="badge">{t.priority}</span>
                    <span className="badge">{t.status}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button
                    className={t.isTop3 ? "btn-primary shadow-[0_0_15px_rgba(59,130,246,0.15)]" : "btn-ghost"}
                    onClick={() => toggleTop3(t)}
                  >
                    ⭐ Toggle Top 3
                  </button>
                  <button className="btn-ghost" onClick={() => scheduleTask(t.id, "")}>
                    ↩️ Move to Inbox
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reflection */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">🧠 One Lesson Today</h3>
          <span className="badge">optional</span>
        </div>

        <textarea
          className="input min-h-[120px] w-full resize-y text-sm font-medium"
          placeholder="Write 1 lesson from today (why you delayed / what worked)..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="flex items-center justify-between mt-4 flex-wrap gap-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Your reflections are securely saved to Firestore.
          </p>
          <button
            className="btn-primary px-6 h-10 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
            onClick={saveNote}
            disabled={noteSaving}
          >
            {noteSaving ? "Saving..." : "💾 Save Note"}
          </button>
        </div>
      </div>
    </div>
  );
}
