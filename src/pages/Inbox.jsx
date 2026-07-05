import React, { useMemo, useState } from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import { useKeyboard } from "../hooks/useKeyboard";
import { useFocusTrap } from "../hooks/useFocusTrap";
import ConfirmDialog from "../components/ConfirmDialog";
import { useSEO } from "../hooks/useSEO";

export default function Inbox() {
  const { tasks: allTasks } = useTasks();
  const { addTask, deleteTask, completeTask, updateTask } = useTaskActions();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleTask, setScheduleTask] = useState(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const trapRef = useFocusTrap(scheduleOpen);

  useSEO({
    title: "Inbox",
    description: "Capture tasks quickly and schedule them later."
  });

  useKeyboard({
    "escape": () => {
      if (scheduleOpen) setScheduleOpen(false);
    }
  });

  const tasks = useMemo(() => {
    return allTasks
      .filter((t) => !t.dueDate && t.status !== "done")
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [allTasks]);

  const addInboxTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await addTask({
        title: title.trim(),
        dueDate: "",
        startTime: "",
        endTime: "",
        type: "personal",
        priority: "medium",
        difficulty: "normal",
      });
      setTitle("");
      toast.success("Task captured");
    } catch (err) { console.error(err);
      toast.error("Failed to add task");
    }
  };

  const confirmDelete = async () => {
    const { id } = deleteDialog;
    setDeleteDialog({ isOpen: false, id: null });
    try {
      await deleteTask(id);
      toast.info("Task deleted");
    } catch (err) { console.error(err);
      toast.error("Failed to delete task");
    }
  };

  const handleComplete = async (id) => {
    try {
      await completeTask(id);
      toast.success("Task completed! 🎉");
    } catch (err) { console.error(err);
      toast.error("Failed to complete task");
    }
  };

  const openSchedule = (task) => {
    setScheduleTask(task);
    setScheduleDate("");
    setScheduleOpen(true);
  };

  const scheduleNow = async () => {
    if (!scheduleTask || !scheduleDate) return;

    try {
      await updateTask(scheduleTask.id, { dueDate: scheduleDate });
      setScheduleOpen(false);
      setScheduleTask(null);
      setScheduleDate("");
      toast.success("Task scheduled");
    } catch (err) { console.error(err);
      toast.error("Failed to schedule task");
    }
  };

  const count = tasks.length;

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">📥 Inbox</h1>
            <p>Capture everything. Decide later. Win daily.</p>
          </div>
          <span className="badge-accent mt-2">{count} unscheduled</span>
        </div>
      </div>

      {/* Quick Add */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">➕ Quick Capture</h3>
          <span className="badge">no date</span>
        </div>

        <form onSubmit={addInboxTask} className="flex gap-3">
          <input
            className="input flex-1"
            placeholder="Write task and press Enter..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="btn-primary w-28 shrink-0">Add</button>
        </form>
      </div>

      {/* Inbox List */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="section-title">Unscheduled Tasks</h3>
          <span className="badge-accent">{tasks.length}</span>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state py-8">
            <span className="empty-state-icon">🌬️</span>
            <p className="empty-state-text">Inbox is empty. Your mind is clear.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => (
              <div key={t.id} className="task-card flex items-start justify-between gap-4 flex-wrap group">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-lg text-[var(--text-primary)]">{t.title}</p>
                  <p className="text-xs font-medium text-[var(--text-muted)] mt-1.5">
                    📥 Inbox • created:{" "}
                    {t.createdAt ? new Date(t.createdAt).toLocaleString() : "-"}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button className="btn-primary shadow-[0_0_15px_rgba(59,130,246,0.15)]" onClick={() => openSchedule(t)}>
                    📅 Schedule
                  </button>

                  <button className="btn-success shadow-[0_0_15px_rgba(34,197,94,0.15)]" onClick={() => handleComplete(t.id)}>
                    ✅ Done
                  </button>

                  <button className="btn-danger" onClick={() => setDeleteDialog({ isOpen: true, id: t.id })}>
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Popup */}
      {scheduleOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4" onClick={() => setScheduleOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity" />

          <div
            ref={trapRef}
            className="relative w-full max-w-lg section-card border border-[var(--border)] shadow-2xl transform scale-100 transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5 border-b border-[var(--border)] pb-4">
              <div>
                <h3 className="section-title text-xl">📅 Schedule Task</h3>
                <p className="text-sm font-bold text-[var(--text-muted)] mt-2 line-clamp-2">
                  {scheduleTask?.title}
                </p>
              </div>

              <button className="btn-ghost hover:bg-[var(--glass-hover)] shrink-0" onClick={() => setScheduleOpen(false)}>
                ✕ Close
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Select Date</label>
                <input
                  type="date"
                  className="input w-full"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  autoFocus
                />
              </div>

              <button className="btn-primary w-full h-12 text-base shadow-[0_0_20px_rgba(59,130,246,0.3)] mt-2" onClick={scheduleNow} disabled={!scheduleDate}>
                ✅ Schedule Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task from your inbox?"
        confirmText="Delete Task"
        isDanger={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, id: null })}
      />
    </div>
  );
}
