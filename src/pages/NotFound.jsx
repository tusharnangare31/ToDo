import React from "react";
import { Link } from "react-router-dom";
import { useSEO } from "../hooks/useSEO";

export default function NotFound() {
  useSEO({
    title: "404 Not Found",
    description: "The page you are looking for doesn't exist."
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-fade-in relative overflow-hidden bg-black">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[var(--accent)] opacity-[0.03] blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--accent-glow)] to-fuchsia-500 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-[var(--accent)]/20 mb-8">
          404
        </div>
        
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
          Lost in Time.
        </h1>
        
        <p className="text-zinc-400 text-base max-w-sm mb-10 leading-relaxed font-medium">
          The page you are looking for doesn't exist or has been moved. Let's get you back to executing your goals.
        </p>
        
        <Link 
          to="/app"
          className="btn-primary px-8 h-12 text-base shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:scale-105 transition-transform"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
