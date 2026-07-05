import React, { useState } from "react";
import { todayKey } from "../utils/dateUtils";

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(todayKey());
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
  const [expanded, setExpanded] = useState(false);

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
      await onAdd({
        title: trimmedTitle,
        dueDate,
        startTime,
        endTime,
        priority,
        type,
        difficulty,
        status: "pending",
        postponeCount: 0,
        completedAt: null,
        learningMode: learningMode || null,
        revisionBlock: learningMode === "revision" ? revisionBlock : "",
        topic: topic.trim() || "",
      });

      setTitle("");
      setStartTime("");
      setEndTime("");
      setPriority("medium");
      setDifficulty("normal");
      setLearningMode("");
      setRevisionBlock("");
      setTopic("");
    } catch (err) {
      console.error("Failed to add task:", err);
      setError("Failed to add task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-200">Add Task</h3>
        <span className="badge-accent">new</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          className="input"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          aria-label="Task title"
        />

        <div className="grid grid-cols-3 gap-2">
          <input
            type="date"
            className="input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={submitting}
            aria-label="Due date"
          />
          <select
            className="select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={submitting}
            aria-label="Priority"
          >
            <option value="high">🔥 High</option>
            <option value="medium">⚡ Medium</option>
            <option value="low">🌙 Low</option>
          </select>
          <select
            className="select"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={submitting}
            aria-label="Task type"
          >
            <option value="study">📚 Study</option>
            <option value="work">💼 Work</option>
            <option value="health">💪 Health</option>
            <option value="personal">🏠 Personal</option>
          </select>
        </div>

        {/* Expandable options */}
        <button
          type="button"
          className="text-[11px] text-zinc-500 hover:text-zinc-300 transition"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "▾ Less options" : "▸ More options"}
        </button>

        {expanded && (
          <div className="space-y-3 animate-fade-in">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                className="input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="Start time"
                disabled={submitting}
                aria-label="Start time"
              />
              <input
                type="time"
                className="input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="End time"
                disabled={submitting}
                aria-label="End time"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                className="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                disabled={submitting}
                aria-label="Difficulty"
              >
                <option value="easy">Easy</option>
                <option value="normal">Normal</option>
                <option value="hard">Hard</option>
              </select>
              <select
                className="select"
                value={learningMode}
                onChange={(e) => setLearningMode(e.target.value)}
                disabled={submitting}
                aria-label="Learning mode"
              >
                <option value="">No learning mode</option>
                <option value="new_topic">🌱 New Topic</option>
                <option value="revision">🔁 Revision</option>
              </select>
            </div>

            {learningMode === "revision" && (
              <select
                className="select"
                value={revisionBlock}
                onChange={(e) => setRevisionBlock(e.target.value)}
                disabled={submitting}
                aria-label="Revision block"
              >
                <option value="">Select revision block</option>
                <option value="Block A">Block A (1 day)</option>
                <option value="Block B">Block B (3 days)</option>
                <option value="Block C">Block C (7 days)</option>
                <option value="Block D">Block D (21 days)</option>
              </select>
            )}

            <input
              className="input"
              placeholder="Topic / subject (optional)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={submitting}
              aria-label="Topic or subject"
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-[var(--danger)] bg-[var(--danger-dim)] border rounded-xl p-3" style={{ borderColor: "var(--danger-border)" }}>
            {error}
          </p>
        )}

        <button className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Adding..." : "Add Task"}
        </button>
      </form>
    </div>
  );
}
