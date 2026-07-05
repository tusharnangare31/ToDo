import { useEffect, useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { useSettings } from "../contexts/SettingsContext";
import { tomorrowKey, todayKey } from "../utils/dateUtils";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  increment,
  writeBatch,
  or,
  and,
  getDoc
} from "firebase/firestore";
import { addScore, updateStreak } from "../utils/stats";

/**
 * Subscribe to all tasks for the current user.
 * Returns { tasks, loading, error }.
 */
export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setTimeout(() => {
        setTasks([]);
        setLoading(false);
      }, 0);
      return;
    }

    setTimeout(() => {
      setLoading(true);
    }, 0);
    const q = query(
      collection(db, "tasks"),
      where("uid", "==", user.uid)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTasks(list);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Tasks snapshot error:", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user]);

  return { tasks, loading, error };
}

/**
 * Common task CRUD actions. Returns stable action functions.
 * Each returns a promise so callers can catch errors.
 */
export function useTaskActions() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { tasks } = useTasks(); // Get current local tasks to count limits

  const checkDailyLimit = (targetDate, ignoreId = null) => {
    if (!targetDate) return;
    const max = settings?.maxDailyTasks || 5;
    const count = tasks.filter(
      (t) =>
        t.dueDate === targetDate &&
        t.id !== ignoreId &&
        t.status !== "done" &&
        t.status !== "failed"
    ).length;

    if (count >= max) {
      throw new Error(`Daily limit of ${max} active tasks reached. Focus and execute the current ones first.`);
    }
  };

  const addTask = async (task) => {
    if (!user) throw new Error("Not authenticated");
    
    if (task.dueDate) {
      checkDailyLimit(task.dueDate);
    }

    const ref = await addDoc(collection(db, "tasks"), {
      ...task,
      uid: user.uid,
      createdAt: Date.now(),
    });
    return ref.id;
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const completeTask = async (id) => {
    const taskRef = doc(db, "tasks", id);
    const snap = await getDoc(taskRef);
    const t = snap.exists() ? snap.data() : {};
    
    await updateDoc(taskRef, {
      status: "done",
      completedAt: Date.now(),
      locked: false,
    });

    // Score calculation
    const diffMap = { low: 5, normal: 10, hard: 15, intense: 25 };
    const score = diffMap[t.difficulty || "normal"] || 10;
    
    try {
      await addScore(user.uid, todayKey(), score, { completed: 1 });
      await updateStreak(user.uid, todayKey());
    } catch(err) {
      console.error("Failed to update stats", err);
    }
  };

  const startTask = async (id, allTasks = []) => {
    const batch = writeBatch(db);

    // Stop other "doing" tasks first
    for (const t of allTasks) {
      if (t.status === "doing" && t.id !== id) {
        batch.update(doc(db, "tasks", t.id), {
          status: "pending",
          locked: false,
        });
      }
    }
    
    batch.update(doc(db, "tasks", id), {
      status: "doing",
      locked: true,
      startedAt: Date.now(),
    });

    await batch.commit();
  };

  const postponeTask = async (id) => {
    checkDailyLimit(tomorrowKey(), id);

    await updateDoc(doc(db, "tasks", id), {
      dueDate: tomorrowKey(),
      status: "pending",
      locked: false,
      postponeCount: increment(1),
    });

    try {
      await addScore(user.uid, todayKey(), -2, { postponed: 1 }); // Penalty for postponing
    } catch(err) {
      console.error("Failed to update stats", err);
    }
  };

  const failTask = async (id, reason = "No reason") => {
    await updateDoc(doc(db, "tasks", id), {
      status: "failed",
      failedAt: Date.now(),
      failedReason: reason,
      locked: false,
    });

    try {
      await addScore(user.uid, todayKey(), -10, { failed: 1 }); // Penalty for failing
    } catch(err) {
      console.error("Failed to update stats", err);
    }
  };

  const updateTask = async (id, data) => {
    if (data.dueDate) {
      checkDailyLimit(data.dueDate, id);
    }
    await updateDoc(doc(db, "tasks", id), data);
  };

  return { addTask, deleteTask, completeTask, startTask, postponeTask, failTask, updateTask };
}
