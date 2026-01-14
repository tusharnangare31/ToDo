import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const DEFAULTS = {
  commitmentMode: true,
  notifications: true,
  dailyPlanTime: "09:00",
  dailyReviewTime: "21:30",
  maxDailyTasks: 5,
};

export default function Settings() {
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const ref = doc(db, "userSettings", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data() || {};
          setSettings({
            ...DEFAULTS,
            ...data,
          });
        } else {
          await setDoc(ref, { uid: user.uid, ...DEFAULTS });
          setSettings(DEFAULTS);
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  const save = async (newSettings) => {
    if (!user) return;
    setSaving(true);
    setSavedMsg("");

    try {
      const ref = doc(db, "userSettings", user.uid);
      await setDoc(ref, { uid: user.uid, ...newSettings }, { merge: true });

      setSavedMsg("Saved ✅");
      setTimeout(() => setSavedMsg(""), 1200);
    } catch (e) {
      console.log(e);
      setSavedMsg("Save failed ❌");
      setTimeout(() => setSavedMsg(""), 1500);
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    save(next);
  };

  if (loading) {
    return <div className="card p-6">Loading settings...</div>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">⚙️ Settings</h2>
            <p className="text-sm text-zinc-400 mt-2">
              Your discipline system rules. Decide once. Follow daily.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {saving ? (
              <span className="badge">Saving...</span>
            ) : savedMsg ? (
              <span className="badge">{savedMsg}</span>
            ) : (
              <span className="badge">Auto Save ON</span>
            )}
          </div>
        </div>
      </div>

      {/* Discipline */}
      <div className="card p-6 space-y-5">
        <div>
          <h3 className="text-lg font-semibold">🛡 Discipline Rules</h3>
          <p className="text-sm text-zinc-400 mt-1">
            These settings change your behavior.
          </p>
        </div>

        {/* Commitment Mode */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-semibold">Commitment Mode</p>
            <p className="text-sm text-zinc-400 mt-1">
              If ON: once a task is started (or created), you cannot delete it.
              Only Done or Fail.
            </p>
          </div>

          <button
            className={[
              settings.commitmentMode ? "btn-primary" : "btn-ghost",
              "w-[140px] h-11 flex items-center justify-center rounded-2xl",
            ].join(" ")}
            onClick={() => update("commitmentMode", !settings.commitmentMode)}
          >
            {settings.commitmentMode ? "ON" : "OFF"}
          </button>
        </div>

        {/* Max Daily Tasks */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-semibold">Max Daily Tasks</p>
            <p className="text-sm text-zinc-400 mt-1">
              Prevents “too many tasks = no action”. Recommended: 5.
            </p>
          </div>

          <select
            className="select w-[180px]"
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
      <div className="card p-6 space-y-5">
        <div>
          <h3 className="text-lg font-semibold">🔔 Planning & Reminders</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Helps you stop forgetting tasks.
          </p>
        </div>

        {/* Notifications */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-semibold">Notifications</p>
            <p className="text-sm text-zinc-400 mt-1">
              If ON: you’ll later be able to enable browser notifications.
            </p>
          </div>

          <button
            className={[
              settings.notifications ? "btn-primary" : "btn-ghost",
              "w-[140px] h-11 flex items-center justify-center rounded-2xl",
            ].join(" ")}
            onClick={() => update("notifications", !settings.notifications)}
          >
            {settings.notifications ? "ON" : "OFF"}
          </button>
        </div>

        {/* Daily plan time */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <p className="font-semibold">Daily Planning Time</p>
            <p className="text-sm text-zinc-400 mt-1">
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
            <p className="font-semibold">Evening Review Time</p>
            <p className="text-sm text-zinc-400 mt-1">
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
      <div className="card p-6">
        <p className="text-sm text-zinc-300 leading-relaxed">
          <span className="font-semibold">Remember:</span> consistency is a
          tradition — build it daily, and time will obey.
        </p>
      </div>
    </div>
  );
}
