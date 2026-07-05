import React from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import ReactCalendar from "../components/ReactCalendar";
import { useSEO } from "../hooks/useSEO";

export default function Calendar() {
  const { tasks } = useTasks();
  const { addTask } = useTaskActions();
  const toast = useToast();

  useSEO({
    title: "Calendar",
    description: "Visualize and plan your tasks across the month."
  });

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
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">📅 Calendar</h1>
            <p>Plan your execution strategy. See the big picture.</p>
          </div>
        </div>
      </div>

      <ReactCalendar tasks={tasks} onQuickAdd={handleQuickAdd} />
    </div>
  );
}
