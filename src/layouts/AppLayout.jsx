import React, { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useKeyboard } from "../hooks/useKeyboard";

const NAV_ITEMS = [
  { to: "/app", label: "Dashboard" },
  { to: "/app/today", label: "Today" },
  { to: "/app/plan", label: "Plan Tomorrow" },
  { to: "/app/inbox", label: "Inbox" },
  { to: "/app/tasks", label: "All Tasks" },
  { to: "/app/calendar", label: "Calendar" },
  { to: "/app/stats", label: "Stats" },
  { to: "/app/life", label: "Life Calendar" },
  { to: "/app/settings", label: "Settings" },
];

const NavLinks = () => (
  <nav className="flex flex-col gap-1 w-full pb-20 lg:pb-0">
    {NAV_ITEMS.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === "/app"}
        className={({ isActive }) =>
          [
            "relative px-4 py-3 rounded-xl text-sm font-medium transition-all group flex items-center justify-between",
            isActive
              ? "bg-[var(--glass-hover)] text-white font-semibold"
              : "text-zinc-400 hover:text-white hover:bg-[var(--glass-light)]",
          ].join(" ")
        }
      >
        {({ isActive }) => (
          <>
            <span>{item.label}</span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-fade-in" />
            )}
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const trapRef = useFocusTrap(navOpen);

  // Close drawer on route change
  React.useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when drawer is open
  React.useEffect(() => {
    if (navOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [navOpen]);

  useKeyboard({
    escape: () => {
      if (navOpen) setNavOpen(false);
    },
  });

  const initials = (user?.displayName || user?.email || "U")
    .split(/[\s@]/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar onOpenNav={() => setNavOpen(true)} />

      {/* Accent gradient line under header */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[var(--accent-dim)] to-transparent opacity-50" />

      <div className="flex max-w-[1440px] mx-auto w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto border-r border-white/5 py-6 px-4 custom-scrollbar">
          <NavLinks />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0 max-w-full">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer Overlay */}
      {navOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden animate-fade-in"
          onClick={() => setNavOpen(false)}
        />
      )}

      {/* Mobile Drawer Content */}
      <aside
        ref={trapRef}
        className={[
          "fixed top-0 left-0 bottom-0 w-72 bg-[var(--bg-elevated)] border-r border-white/10 z-50 lg:hidden overflow-y-auto transform transition-transform duration-300 ease-out flex flex-col",
          navOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-glow)] to-fuchsia-500 flex items-center justify-center text-white text-xs font-black shadow-lg">
              T
            </div>
            <span className="font-bold text-lg tracking-tight">Tempo</span>
          </div>
          <button
            onClick={() => setNavOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--glass-light)] hover:bg-[var(--glass-hover)] transition-colors"
          >
            ✕
          </button>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
          <NavLinks />
        </div>

        <div className="p-4 border-t border-white/10 bg-[var(--glass-light)] shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid var(--accent-border)" }}>
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate text-white">{user?.displayName || "User"}</p>
              <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
