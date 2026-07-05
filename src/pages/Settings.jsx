import React, { useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { doc, setDoc } from "firebase/firestore";
import { useSettings } from "../contexts/SettingsContext";
import { useSEO } from "../hooks/useSEO";

export default function Settings() {
  const { user } = useAuth();
  const toast = useToast();
  const { settings, loading } = useSettings();

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useSEO({
    title: "Settings",
    description: "Configure your discipline rules and system settings."
  });

  const save = async (newSettings) => {
    if (!user) return;
    setSaving(true);
    setSavedMsg("");

    try {
      const ref = doc(db, "userSettings", user.uid);
      await setDoc(ref, { uid: user.uid, ...newSettings }, { merge: true });

      setSavedMsg("Saved ✅");
      toast.success("Settings saved");
      setTimeout(() => setSavedMsg(""), 1200);
    } catch (e) {
      console.log(e);
      setSavedMsg("Save failed ❌");
      toast.error("Failed to save settings");
      setTimeout(() => setSavedMsg(""), 1500);
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => {
    const next = { ...settings, [key]: value };
    save(next);
  };

  if (loading) {
    return <div className="card p-6">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">⚙️ Settings</h1>
            <p>Your discipline system rules. Decide once. Follow daily.</p>
          </div>

          <div className="flex items-center gap-2 mt-2">
            {saving ? (
              <span className="badge-warn animate-pulse-glow">Saving...</span>
            ) : savedMsg ? (
              <span className="badge-success">{savedMsg}</span>
            ) : (
              <span className="badge">Auto Save ON</span>
            )}
          </div>
        </div>
      </div>

      {/* Discipline */}
      <div className="section-card space-y-6">
        <div className="border-b border-[var(--border)] pb-4 mb-4">
          <h3 className="section-title text-xl">🛡 Discipline Rules</h3>
          <p className="text-sm font-medium text-[var(--text-muted)] mt-1">
            These settings change your behavior.
          </p>
        </div>

        {/* Commitment Mode */}
        <div className="flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-[var(--border)]">
          <div className="max-w-xl">
            <p className="font-bold text-[var(--text-primary)]">Commitment Mode</p>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              If ON: once a task is started (or created), you cannot delete it.
              Only Done or Fail.
            </p>
          </div>

          <button
            className={[
              settings.commitmentMode ? "btn-primary shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "btn-ghost",
              "w-28 h-10 flex items-center justify-center font-bold text-sm",
            ].join(" ")}
            onClick={() => update("commitmentMode", !settings.commitmentMode)}
          >
            {settings.commitmentMode ? "ON" : "OFF"}
          </button>
        </div>

        {/* Max Daily Tasks */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-bold text-[var(--text-primary)]">Max Daily Tasks</p>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              Prevents “too many tasks = no action”. Recommended: 5.
            </p>
          </div>

          <select
            className="select w-[180px] font-medium"
            value={settings.maxDailyTasks}
            onChange={(e) => update("maxDailyTasks", Number(e.target.value))}
          >
            {[3, 5, 7, 10, 15].map((n) => (
              <option key={n} value={n}>
                {n} tasks/day
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notifications */}
      <div className="section-card space-y-6">
        <div className="border-b border-[var(--border)] pb-4 mb-4">
          <h3 className="section-title text-xl">🔔 Planning & Reminders</h3>
          <p className="text-sm font-medium text-[var(--text-muted)] mt-1">
            Helps you stop forgetting tasks.
          </p>
        </div>

        {/* Notifications */}
        <div className="flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-[var(--border)]">
          <div className="max-w-xl">
            <p className="font-bold text-[var(--text-primary)]">Notifications</p>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              If ON: you’ll later be able to enable browser notifications.
            </p>
          </div>

          <button
            className={[
              settings.notifications ? "btn-primary shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "btn-ghost",
              "w-28 h-10 flex items-center justify-center font-bold text-sm",
            ].join(" ")}
            onClick={() => update("notifications", !settings.notifications)}
          >
            {settings.notifications ? "ON" : "OFF"}
          </button>
        </div>

        {/* Daily plan time */}
        <div className="flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-[var(--border)]">
          <div className="max-w-xl">
            <p className="font-bold text-[var(--text-primary)]">Daily Planning Time</p>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              This is your “start engine” time.
            </p>
          </div>

          <input
            type="time"
            className="input w-[180px]"
            value={settings.dailyPlanTime}
            onChange={(e) => update("dailyPlanTime", e.target.value)}
          />
        </div>

        {/* Daily review time */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-bold text-[var(--text-primary)]">Evening Review Time</p>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              Close the day properly. Plan tomorrow.
            </p>
          </div>

          <input
            type="time"
            className="input w-[180px]"
            value={settings.dailyReviewTime}
            onChange={(e) => update("dailyReviewTime", e.target.value)}
          />
        </div>
      </div>

      {/* Footer Note */}
      <div className="section-card border-l-4 border-l-[var(--accent)] bg-[var(--accent-dim)]">
        <p className="text-sm font-medium text-[var(--text-muted)] leading-relaxed">
          <span className="font-bold text-[var(--text-primary)]">Remember:</span> consistency is a
          tradition — build it daily, and time will obey.
        </p>
      </div>
    </div>
  );
}
