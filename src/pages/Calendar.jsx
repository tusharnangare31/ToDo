import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import ReactCalendar from "../components/ReactCalendar";

export default function Calendar() {
  const user = auth.currentUser;
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(list);
    });

    return () => unsub();
  }, [user]);

  return (
    <div className="space-y-5">
      <ReactCalendar tasks={tasks} />
    </div>
  );
}
