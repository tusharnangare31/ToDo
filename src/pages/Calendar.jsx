import React from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import ReactCalendar from "../components/ReactCalendar";

export default function Calendar() {
  const { tasks } = useTasks();
  const { addTask } = useTaskActions();
  const toast = useToast();

  const handleQuickAdd = async (task) => {
    try {
      await addTask(task);
      toast.success("Task added from calendar");
    } catch (err) { console.error(err);
      toast.error("Failed to add task");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h2>🗓️ Calendar</h2>
            <p>Your bird's-eye view of time.</p>
          </div>
        </div>
      </div>

      <ReactCalendar tasks={tasks} onQuickAdd={handleQuickAdd} />
    </div>
  );
}
