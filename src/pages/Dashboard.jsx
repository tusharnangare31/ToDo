import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";

import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import ReactCalendar from "../components/ReactCalendar";
import LifeCalendar from "../components/LifeCalendar";
import DashboardStats from "../components/DashboardStats";
import TopThree from "../components/TopThree";

function tomorrowKey() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function Dashboard() {
  const navigate = useNavigate(); // ✅ Hook INSIDE component

  const [tasks, setTasks] = useState([]);
  const user = auth.currentUser;

  // ✅ if user not ready (refresh case), go login
  useEffect(() => {
    if (!user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(list);
    });

    return () => unsub();
  }, [user]);

  const addTask = async (task) => {
    if (!user) return;

    await addDoc(collection(db, "tasks"), {
      ...task,
      uid: user.uid,
      createdAt: Date.now(),
    });
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const completeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      status: "done",
      completedAt: Date.now(),
    });
  };

  const postponeTask = async (id) => {
    await updateDoc(doc(db, "tasks", id), {
      dueDate: tomorrowKey(),
      status: "pending",
      postponeCount: 1,
    });
  };

  const failTask = async (id, reason) => {
    await updateDoc(doc(db, "tasks", id), {
      status: "failed",
      failedAt: Date.now(),
      failedReason: reason || "No reason",
    });
  };

  return (
    <div className="space-y-5">
      <DashboardStats tasks={tasks} />

      {/* ✅ Life Calendar on top */}
      <LifeCalendar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-5">
          <TopThree tasks={tasks} />
          <TaskForm onAdd={addTask} />
        </div>

        <div className="lg:col-span-8 space-y-5">
          <ReactCalendar tasks={tasks} onQuickAdd={addTask} />

          <TaskList
            tasks={tasks}
            onDelete={deleteTask}
            onComplete={completeTask}
            onPostpone={postponeTask}
            onFail={failTask}
          />
        </div>
      </div>
    </div>
  );
}
