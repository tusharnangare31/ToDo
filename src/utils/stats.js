import { db } from "../firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

export function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function yesterdayKey() {
  const t = new Date();
  t.setDate(t.getDate() - 1);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dailyDocId(uid, dateKey) {
  return `${uid}_${dateKey}`;
}

// ✅ initialize a day doc if not exists
export async function ensureDay(uid, dateKey) {
  const ref = doc(db, "dailyStats", dailyDocId(uid, dateKey));
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid,
      dateKey,
      score: 0,
      completed: 0,
      failed: 0,
      postponed: 0,
      streak: 0,
      lastUpdated: Date.now(),
    });
  }

  return ref;
}

// ✅ updates score & counters
export async function addScore(uid, dateKey, delta, counters = {}) {
  const ref = await ensureDay(uid, dateKey);

  const snap = await getDoc(ref);
  const data = snap.data();

  await updateDoc(ref, {
    score: (data.score || 0) + delta,
    completed: (data.completed || 0) + (counters.completed || 0),
    failed: (data.failed || 0) + (counters.failed || 0),
    postponed: (data.postponed || 0) + (counters.postponed || 0),
    lastUpdated: Date.now(),
  });
}

// ✅ calculate/update streak
export async function updateStreak(uid, dateKey) {
  const todayRef = await ensureDay(uid, dateKey);

  const yKey = yesterdayKey();
  const yRef = doc(db, "dailyStats", dailyDocId(uid, yKey));
  const ySnap = await getDoc(yRef);

  const yStreak = ySnap.exists() ? (ySnap.data().streak || 0) : 0;

  // If today already has streak don't overwrite
  const todaySnap = await getDoc(todayRef);
  const todayData = todaySnap.data();
  if ((todayData.streak || 0) > 0) return;

  await updateDoc(todayRef, {
    streak: yStreak + 1,
    lastUpdated: Date.now(),
  });
}
