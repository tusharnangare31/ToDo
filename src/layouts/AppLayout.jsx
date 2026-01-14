import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const linkClass = ({ isActive }) =>
  `block px-2.5 py-3 rounded-2xl transition border ${
    isActive
      ? "bg-white text-black border-white"
      : "bg-white/5 text-white border-white/10 hover:bg-white/10"
  }`;

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-white/10 blur-[120px]" />
        <div className="absolute top-64 right-[-200px] w-[700px] h-[700px] rounded-full bg-white/5 blur-[120px]" />
      </div>

      <Navbar />

      {/* ✅ Full width frame + viewport height */}
      <div className="relative w-full px-3 sm:px-4 lg:px-6 xl:px-8 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-3 card px-2 py-4 h-fit lg:sticky lg:top-[92px]">
          <h3 className="text-sm font-semibold mb-3 text-zinc-300 px-2">
            Navigation
          </h3>

          <div className="space-y-2">
            <NavLink to="/app" end className={linkClass}>
              🏠 Dashboard
            </NavLink>
            <NavLink to="/app/today" className={linkClass}>
                ☀️ Today
            </NavLink>
            <NavLink to="/app/plan" className={linkClass}>
                🌙 Plan Tomorrow
            </NavLink>

            <NavLink to="/app/inbox" className={linkClass}>
                📥 Inbox
            </NavLink>
            <NavLink to="/app/tasks" className={linkClass}>
              ✅ Tasks
            </NavLink>
            <NavLink to="/app/calendar" className={linkClass}>
              📅 Calendar
            </NavLink>
            <NavLink to="/app/stats" className={linkClass}>
              📊 Stats
            </NavLink>
            <NavLink to="/app/life" className={linkClass}>
              ⏳ Life Calendar
            </NavLink>
            <NavLink to="/app/settings" className={linkClass}>
              ⚙️ Settings
            </NavLink>
          </div>

          <div className="mt-5 text-xs text-zinc-400 leading-relaxed px-2">
            Discipline is built daily — not in moods.
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
