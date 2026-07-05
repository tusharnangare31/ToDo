import React from "react";
import { useTasks, useTaskActions } from "../hooks/useTasks";
import { useToast } from "../contexts/ToastContext";
import { useAuth } from "../contexts/AuthContext";

import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import ReactCalendar from "../components/ReactCalendar";
import LifeCalendar from "../components/LifeCalendar";
import DashboardStats from "../components/DashboardStats";
import TopThree from "../components/TopThree";
import EditTaskModal from "../components/EditTaskModal";
import { useState } from "react";
import { useSEO } from "../hooks/useSEO";

export default function Dashboard() {
  const { tasks } = useTasks();
  const { addTask, deleteTask, completeTask, startTask, postponeTask, failTask, updateTask } = useTaskActions();
  const toast = useToast();
  const { user } = useAuth();

  const [editModal, setEditModal] = useState({ isOpen: false, task: null });

  useSEO({
    title: "Dashboard",
    description: "Your daily rhythm. View stats, priorities, and execute your tasks."
  });

  const handleAdd = async (task) => {
    try {
      await addTask(task);
      toast.success("Task added");
    } catch (err) {
      toast.error("Failed to add task");
      console.error(err);
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      toast.info("Task deleted");
    } catch (err) {
      toast.error("Failed to delete task");
      console.error(err);
    }
  };

  const handleComplete = async (id) => {
    try {
      await completeTask(id);
      toast.success("Task completed! 🎉");
    } catch (err) {
      toast.error("Failed to complete task");
      console.error(err);
    }
  };

  const handleStart = async (id) => {
    try {
      await startTask(id, tasks);
      toast.info("Task started — stay focused");
    } catch (err) {
      toast.error("Failed to start task");
      console.error(err);
    }
  };

  const handlePostpone = async (id) => {
    try {
      await postponeTask(id);
      toast.warn("Task postponed to tomorrow");
    } catch (err) {
      toast.error("Failed to postpone task");
      console.error(err);
    }
  };

  const handleFail = async (id, reason) => {
    try {
      await failTask(id, reason);
      toast.error("Task marked as failed");
    } catch (err) {
      toast.error("Failed to update task");
      console.error(err);
    }
  };

  const handleEditSave = async (id, data) => {
    try {
      await updateTask(id, data);
      toast.success("Task updated");
    } catch (err) {
      toast.error("Failed to update task");
      console.error(err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 animate-fade-in p-6">
      
      {/* Greeting Header */}
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">{getGreeting()}, {user?.displayName?.split(' ')[0] || 'there'}.</h1>
            <p>{today} — Time to execute.</p>
          </div>
        </div>
      </div>

      <DashboardStats tasks={tasks} />

      <LifeCalendar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-5">
          <TopThree tasks={tasks} />
          <TaskForm onAdd={handleAdd} />
        </div>

        <div className="lg:col-span-8 space-y-5">
          <ReactCalendar tasks={tasks} onQuickAdd={handleAdd} />

          <TaskList
            tasks={tasks}
            onDelete={handleDelete}
            onComplete={handleComplete}
            onPostpone={handlePostpone}
            onFail={handleFail}
            onStart={handleStart}
            onEdit={(task) => setEditModal({ isOpen: true, task })}
          />
        </div>
      </div>

      <EditTaskModal
        isOpen={editModal.isOpen}
        task={editModal.task}
        onClose={() => setEditModal({ isOpen: false, task: null })}
        onSave={handleEditSave}
      />
    </div>
  );
}
