import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const user = auth.currentUser;
  const navigate = useNavigate();

  const username = useMemo(() => {
    if (!user) return "User";
    return user.displayName || user.email?.split("@")[0] || "User";
  }, [user]);

  const todayText = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/", { replace: true }); // ✅ Redirect to login page
    } catch (err) {
      console.log("Logout error:", err);
      alert(err.message);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="w-full px-3 sm:px-4 lg:px-6 xl:px-8 py-4 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white text-black flex items-center justify-center font-black">
            FF
          </div>

          <div className="leading-tight">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              FullFlag Todo{" "}
              <span className="text-zinc-400 font-medium text-sm hidden sm:inline">
                • discipline OS
              </span>
            </h1>

            <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
              {todayText} • Plan the day. Execute the plan.
            </p>
          </div>
        </div>

        {/* Right: User */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-sm font-semibold">{username}</span>
            <span className="text-xs text-zinc-400">{user?.email}</span>
          </div>

          <button onClick={handleLogout} className="px-4 py-3 rounded-2xl font-semibold transition active:scale-[0.98] border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-white">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
