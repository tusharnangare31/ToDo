import React, { useState } from "react";
import { auth } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "./ConfirmDialog";

export default function Navbar({ onOpenNav }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // If not logged in, show a simpler landing page navbar (or nothing, but handled by App layout usually)
  // Wait, Navbar is inside AppLayout which is protected, so user is always present here.

  const handleLogout = async () => {
    setShowLogoutConfirm(false);
    try {
      await signOut(auth);
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const initials = (user?.displayName || user?.email || "U")
    .split(/[\s@]/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-[var(--bg-primary)]/80 backdrop-blur-2xl" style={{ borderColor: "var(--border)" }}>
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenNav}
              className="lg:hidden btn-icon"
              aria-label="Open navigation"
              type="button"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent-glow)] to-fuchsia-500 flex items-center justify-center text-white text-sm font-black shadow-lg shadow-violet-500/20">
                T
              </div>
              <div className="hidden sm:block">
                <h1 className="text-base font-bold tracking-tight text-white leading-none mb-0.5">
                  Tempo
                </h1>
                <p className="text-[10px] text-zinc-400 font-medium leading-none uppercase tracking-widest">
                  your rhythm
                </p>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-white leading-none mb-1">
                  {user?.displayName || user?.email?.split("@")[0]}
                </p>
                <p className="text-[10px] text-zinc-500 leading-none">{user?.email}</p>
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid var(--accent-border)" }}>
                {initials}
              </div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden md:block" />

            <button 
              onClick={() => setShowLogoutConfirm(true)} 
              className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              aria-label="Logout"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <ConfirmDialog
        isOpen={showLogoutConfirm}
        title="Sign Out"
        message="Are you sure you want to sign out of Tempo?"
        confirmText="Sign Out"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
        isDanger={false}
      />
    </>
  );
}
