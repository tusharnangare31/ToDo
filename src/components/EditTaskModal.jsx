import React, { useState, useEffect } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useKeyboard } from "../hooks/useKeyboard";

export default function EditTaskModal({ isOpen, task, onClose, onSave }) {
  const trapRef = useFocusTrap(isOpen);
  
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [priority, setPriority] = useState("medium");
  const [type, setType] = useState("study");
  const [difficulty, setDifficulty] = useState("normal");
  const [learningMode, setLearningMode] = useState("");
  const [revisionBlock, setRevisionBlock] = useState("");
  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task && isOpen) {
      setTitle(task.title || "");
      setDueDate(task.dueDate || "");
      setStartTime(task.startTime || "");
      setEndTime(task.endTime || "");
      setPriority(task.priority || "medium");
      setType(task.type || "study");
      setDifficulty(task.difficulty || "normal");
      setLearningMode(task.learningMode || "");
      setRevisionBlock(task.revisionBlock || "");
      setTopic(task.topic || "");
      setError("");
    }
  }, [task, isOpen]);

  useKeyboard({
    "escape": () => {
      if (isOpen) onClose();
    }
  });

  if (!isOpen || !task) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    if (startTime && endTime && startTime >= endTime) {
      setError("End time must be after start time.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave(task.id, {
        title: trimmedTitle,
        dueDate,
        startTime,
        endTime,
        priority,
        type,
        difficulty,
        learningMode: learningMode || null,
        revisionBlock: learningMode === "revision" ? revisionBlock : "",
        topic: topic.trim() || "",
      });
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to save task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity" />

      <div
        ref={trapRef}
        className="relative w-full max-w-lg section-card border border-[var(--border)] shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5 border-b border-[var(--border)] pb-4">
          <h3 className="section-title text-xl">✏️ Edit Task</h3>
          <button className="btn-ghost hover:bg-[var(--glass-hover)] shrink-0" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="input font-bold text-lg text-[var(--text-primary)]"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
            autoFocus
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Due Date</label>
              <input
                type="date"
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={submitting}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Priority</label>
              <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)} disabled={submitting}>
                <option value="high">🔥 High</option>
                <option value="medium">⚡ Medium</option>
                <option value="low">🌙 Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Start Time</label>
              <input type="time" className="input" value={startTime} onChange={(e) => setStartTime(e.target.value)} disabled={submitting} />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">End Time</label>
              <input type="time" className="input" value={endTime} onChange={(e) => setEndTime(e.target.value)} disabled={submitting} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Type</label>
              <select className="select" value={type} onChange={(e) => setType(e.target.value)} disabled={submitting}>
                <option value="study">📚 Study</option>
                <option value="work">💼 Work</option>
                <option value="health">💪 Health</option>
                <option value="personal">🏠 Personal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Difficulty</label>
              <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={submitting}>
                <option value="easy">Easy</option>
                <option value="normal">Normal</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Learning Mode</label>
              <select className="select" value={learningMode} onChange={(e) => setLearningMode(e.target.value)} disabled={submitting}>
                <option value="">No learning mode</option>
                <option value="new_topic">🌱 New Topic</option>
                <option value="revision">🔁 Revision</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Revision Block</label>
              <select className="select" value={revisionBlock} onChange={(e) => setRevisionBlock(e.target.value)} disabled={submitting || learningMode !== "revision"}>
                <option value="">Select block</option>
                <option value="Block A">Block A (1 day)</option>
                <option value="Block B">Block B (3 days)</option>
                <option value="Block C">Block C (7 days)</option>
                <option value="Block D">Block D (21 days)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Topic</label>
            <input
              className="input"
              placeholder="Topic / subject (optional)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="text-xs text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-xl p-3">
              {error}
            </p>
          )}

          <div className="pt-2 flex justify-end gap-3">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn-primary px-8" disabled={submitting}>
              {submitting ? "Saving..." : "💾 Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
