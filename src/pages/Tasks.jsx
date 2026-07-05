import React, { useMemo, useState } from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import ConfirmDialog from "../components/ConfirmDialog";
import { useKeyboard } from "../hooks/useKeyboard";
import EditTaskModal from "../components/EditTaskModal";
import { useSEO } from "../hooks/useSEO";

function badgeVariant(value) {
  const variants = {
    high: "badge-danger",
    medium: "badge-warn",
    low: "badge",
    done: "badge-success",
    pending: "badge",
    failed: "badge-danger",
    doing: "badge-accent animate-pulse-glow",
  };
  return variants[value] || "badge";
}

export default function Tasks() {
  const { tasks } = useTasks();
  const { completeTask, failTask, postponeTask, deleteTask, updateTask } = useTaskActions();
  const toast = useToast();

  // UI states
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [type, setType] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest | priority

  // Dialog states
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [failDialog, setFailDialog] = useState({ isOpen: false, id: null, reason: "" });
  const [editModal, setEditModal] = useState({ isOpen: false, task: null });

  useSEO({
    title: "All Tasks",
    description: "Search, filter, and manage all your tasks."
  });

  useKeyboard({
    "mod+k": () => {
      document.getElementById("task-search-input")?.focus();
    }
  });

  // ✅ Actions via Dialogs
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

  const confirmFail = async () => {
    const { id, reason } = failDialog;
    setFailDialog({ isOpen: false, id: null, reason: "" });
    try {
      await failTask(id, reason || "No reason provided");
      toast.error("Task marked as failed");
    } catch (err) { console.error(err);
      toast.error("Failed to update task");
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

  const handlePostpone = async (id) => {
    try {
      await postponeTask(id);
      toast.warn("Task postponed to tomorrow");
    } catch (err) { console.error(err);
      toast.error("Failed to postpone task");
    }
  };

  const handleEditSave = async (id, data) => {
    try {
      await updateTask(id, data);
      toast.success("Task updated");
    } catch (err) {
      toast.error("Failed to update task");
      console.error(err);
    }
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
    const c = { all: tasks.length, pending: 0, doing: 0, done: 0, failed: 0 };
    for (const t of tasks) {
      if (t.status === "pending") c.pending++;
      else if (t.status === "doing") c.doing++;
      else if (t.status === "done") c.done++;
      else if (t.status === "failed") c.failed++;
    }
    return c;
  }, [tasks]);

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">✅ All Tasks</h1>
            <p>Search. Filter. Execute. No more "tomorrow".</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap mt-2">
            <span className="badge">All: {counts.all}</span>
            <span className="badge">Pending: {counts.pending}</span>
            <span className="badge-accent">Doing: {counts.doing}</span>
            <span className="badge-success">Done: {counts.done}</span>
            <span className="badge-danger">Failed: {counts.failed}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="section-card">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 relative">
            <input
              id="task-search-input"
              className="input w-full pl-10"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
              🔍
            </span>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-muted)] font-mono bg-[var(--glass-light)] px-2 py-1 rounded border border-[var(--border)] hidden sm:inline-block pointer-events-none">
              ⌘K
            </span>
          </div>

          <div className="lg:col-span-2">
            <select className="select w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All status</option>
              <option value="pending">Pending</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select className="select w-full" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="all">All priority</option>
              <option value="high">🔥 High</option>
              <option value="medium">⚡ Medium</option>
              <option value="low">🌙 Low</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select className="select w-full" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All type</option>
              <option value="study">Study</option>
              <option value="work">Work</option>
              <option value="health">Health</option>
              <option value="personal">Personal</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select className="select w-full" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="priority">Sort: Priority</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm font-medium text-[var(--text-muted)]">
          Showing <span className="text-[var(--text-primary)] font-bold">{filtered.length}</span> tasks
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="empty-state py-12">
            <span className="empty-state-icon">📝</span>
            <p className="empty-state-text">No tasks found matching your filters.</p>
          </div>
        ) : (
          filtered.map((t) => (
            <div key={t.id} className="task-card flex items-start justify-between gap-6 flex-wrap group transition-all">
              {/* Left */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="font-bold text-lg">{t.title}</p>
                  <span className={badgeVariant(t.status)}>{(t.status || "pending").toUpperCase()}</span>
                  <span className={badgeVariant(t.priority)}>{t.priority}</span>
                  <span className="badge">#{t.type}</span>
                </div>

                <div className="mt-3 text-sm font-medium text-[var(--text-muted)] flex flex-wrap gap-4">
                  <span className="flex items-center gap-1.5"><span className="text-base">📅</span> {t.dueDate || "No date"}</span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-base">⏰</span> {t.startTime ? t.startTime : "No time"}
                    {t.endTime ? ` → ${t.endTime}` : ""}
                  </span>
                  {t.difficulty && <span className="flex items-center gap-1.5"><span className="text-base">🏋️</span> {t.difficulty}</span>}
                </div>

                {t.failedReason && (
                  <div className="mt-4 text-sm text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-xl p-3 font-medium">
                    <b className="text-[var(--danger)] mr-1">Failed reason:</b> {t.failedReason}
                  </div>
                )}
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button className="btn-ghost" onClick={() => setEditModal({ isOpen: true, task: t })}>
                  ✏️ Edit
                </button>

                {t.status !== "done" && (
                  <button className="btn-success shadow-[0_0_15px_rgba(34,197,94,0.15)]" onClick={() => handleComplete(t.id)}>
                    ✅ Done
                  </button>
                )}

                {t.status === "pending" && (
                  <button className="btn-ghost" onClick={() => handlePostpone(t.id)}>
                    ⏳ Postpone
                  </button>
                )}

                {t.status !== "failed" && t.status !== "done" && (
                  <button className="btn-ghost text-[var(--danger)] hover:text-white hover:bg-[var(--danger)]" onClick={() => setFailDialog({ isOpen: true, id: t.id, reason: "" })}>
                    ❌ Fail
                  </button>
                )}

                <button className="btn-danger" onClick={() => setDeleteDialog({ isOpen: true, id: t.id })}>
                  🗑 Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task? This action cannot be undone."
        confirmText="Delete Permanently"
        isDanger={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, id: null })}
      />

      <ConfirmDialog
        isOpen={failDialog.isOpen}
        title="Fail Task"
        message="Why did you fail this task? Accountability starts here."
        confirmText="Mark as Failed"
        isDanger={true}
        showInput={true}
        inputPlaceholder="Reason for failure..."
        inputValue={failDialog.reason}
        onInputChange={(val) => setFailDialog(prev => ({ ...prev, reason: val }))}
        onConfirm={confirmFail}
        onCancel={() => setFailDialog({ isOpen: false, id: null, reason: "" })}
      />

      <EditTaskModal
        isOpen={editModal.isOpen}
        task={editModal.task}
        onClose={() => setEditModal({ isOpen: false, task: null })}
        onSave={handleEditSave}
      />
    </div>
  );
}
