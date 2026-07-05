import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

import { auth, googleProvider } from "../firebase";
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useSEO } from "../hooks/useSEO";

export default function Login() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useSEO({
    title: "Tempo - Discipline OS",
    description: "Tempo is not just a to-do list. It's a comprehensive system designed to enforce discipline, track execution, and visualize your life."
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      navigate("/app", { replace: true });
    }
  }, [user, authLoading, navigate]);

  if (user || authLoading) return null; // Avoid flicker

  // Google Login
  const handleGoogle = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
      // navigation handled by useEffect
    } catch (err) {
      console.error("Google login error:", err);
      toast.error("Google login failed. Please try again.");
      setLoading(false);
    }
  };

  // Email login / register
  const handleEmail = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.warn("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        if (!name.trim()) {
          toast.warn("Please enter your name.");
          setLoading(false);
          return;
        }

        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCred.user, { displayName: name });
        toast.success("Account created! Welcome to Tempo.");
        // navigation handled by useEffect
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        // navigation handled by useEffect
      }
    } catch (err) {
      console.error("Email auth error:", err);
      if (err.code === "auth/email-already-in-use") toast.error("This email is already registered.");
      else if (err.code === "auth/invalid-credential") toast.error("Wrong email or password.");
      else if (err.code === "auth/weak-password") toast.error("Password must be at least 6 characters.");
      else toast.error(err.message);
      setLoading(false);
    }
  };

  // Forgot password
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.warn("Please enter your email first to reset your password.");
      return;
    }
    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset email sent! Check your inbox.");
    } catch (err) {
      console.error("Password reset error:", err);
      if (err.code === "auth/user-not-found") toast.error("No account found with this email.");
      else toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const scrollToAuth = () => {
    document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white overflow-x-hidden selection:bg-[var(--accent-dim)] selection:text-white">
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] max-w-[800px] max-h-[800px] rounded-full blur-[120px] animate-blob mix-blend-screen opacity-50" style={{ background: "var(--blob-1)" }} />
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full blur-[100px] animate-blob mix-blend-screen opacity-40" style={{ background: "var(--blob-2)", animationDelay: "2s" }} />
      </div>

      {/* Navbar (Landing) */}
      <nav className="relative z-10 border-b border-white/10 bg-[var(--bg-primary)]/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-glow)] to-fuchsia-500 flex items-center justify-center text-white text-base font-black shadow-lg shadow-violet-500/20">
              T
            </div>
            <span className="text-xl font-bold tracking-tight">Tempo</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => { setIsRegister(false); scrollToAuth(); }} 
              className="text-sm font-medium text-zinc-300 hover:text-white transition-colors hidden sm:block"
            >
              Log in
            </button>
            <button 
              onClick={() => { setIsRegister(true); scrollToAuth(); }} 
              className="btn-primary"
            >
              Start for free
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="pt-24 pb-32 px-6 max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)] text-xs font-semibold tracking-wide mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
            DISCIPLINE OS
          </div>
          
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter mb-8 leading-[1.1] animate-fade-in stagger">
            Master your <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 animate-gradient">rhythm.</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in" style={{ animationDelay: '100ms' }}>
            Tempo is not just a to-do list. It's a comprehensive system designed to enforce discipline, track execution, and visualize your life. Plan once, execute daily.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <button onClick={scrollToAuth} className="btn-primary h-14 px-8 text-base w-full sm:w-auto shadow-xl shadow-violet-500/20">
              Start building discipline
            </button>
            <a href="#features" className="btn-ghost h-14 px-8 text-base w-full sm:w-auto flex items-center justify-center">
              See how it works
            </a>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 px-6 bg-black/40 border-y border-white/5">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Systematize your success.</h2>
              <p className="text-zinc-400">Everything you need to execute consistently.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card p-8 group">
                <div className="w-12 h-12 rounded-2xl bg-[var(--accent-dim)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform">
                  🎯
                </div>
                <h3 className="text-xl font-bold mb-3">Top 3 Priorities</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Focus on what actually moves the needle. Tempo limits your primary daily focus to exactly 3 tasks to prevent overwhelm and ensure execution.
                </p>
              </div>

              <div className="card p-8 group">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform">
                  ⏳
                </div>
                <h3 className="text-xl font-bold mb-3">Life Calendar</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Visualize your entire year as a grid of days. Watch time pass in real-time. Feel the urgency to execute today, because you can never get it back.
                </p>
              </div>

              <div className="card p-8 group">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform">
                  🔥
                </div>
                <h3 className="text-xl font-bold mb-3">Discipline Scoring</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Every action is graded. Complete tasks to build your score, but beware—postponing or failing tasks drops your discipline rating. Keep the streak alive.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Strip */}
        <section className="py-20 px-6 border-b border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-around gap-12 text-center">
            <div>
              <p className="text-5xl font-black mb-2">1M+</p>
              <p className="text-sm font-semibold tracking-widest text-zinc-500 uppercase">Tasks Completed</p>
            </div>
            <div>
              <p className="text-5xl font-black mb-2">98%</p>
              <p className="text-sm font-semibold tracking-widest text-zinc-500 uppercase">Consistency Rate</p>
            </div>
            <div>
              <p className="text-5xl font-black mb-2">24/7</p>
              <p className="text-sm font-semibold tracking-widest text-zinc-500 uppercase">Cloud Sync</p>
            </div>
          </div>
        </section>

        {/* Auth Section */}
        <section id="auth-section" className="py-32 px-6 max-w-5xl mx-auto">
          <div className="card p-1 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              
              {/* Pitch side */}
              <div className="p-10 lg:p-14 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-white/5">
                <h2 className="text-3xl font-bold tracking-tight mb-4">
                  {isRegister ? "Join the 1% who execute." : "Welcome back to the grind."}
                </h2>
                <p className="text-zinc-400 mb-8 leading-relaxed">
                  {isRegister 
                    ? "Create your account today and start building the discipline required to achieve your massive goals. No credit card required."
                    : "Log in to view your dashboard, check your daily score, and conquer your top 3 tasks for today."}
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</span>
                    Free forever core features
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</span>
                    End-to-end synced instantly
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</span>
                    No dark patterns or ads
                  </div>
                </div>
              </div>

              {/* Form side */}
              <div className="p-10 lg:p-14 bg-[var(--bg-primary)]">
                <div className="mb-8">
                  <h3 className="text-xl font-bold">
                    {isRegister ? "Create Account" : "Sign In"}
                  </h3>
                </div>

                <form onSubmit={handleEmail} className="space-y-4">
                  {isRegister && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">Full Name</label>
                      <input
                        className="input"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                        aria-label="Full name"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">Email</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      aria-label="Email address"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide">Password</label>
                      {!isRegister && (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          className="text-xs font-medium text-[var(--accent)] hover:text-white transition-colors focus:outline-none"
                          disabled={loading}
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <input
                      className="input"
                      placeholder="••••••••"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      aria-label="Password"
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full h-12 text-base mt-2" disabled={loading}>
                    {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
                  </button>
                </form>

                <div className="my-6 flex items-center gap-4">
                  <div className="h-[1px] bg-white/10 flex-1" />
                  <span className="text-xs font-semibold text-zinc-500 tracking-wider">OR</span>
                  <div className="h-[1px] bg-white/10 flex-1" />
                </div>

                <button 
                  type="button"
                  onClick={handleGoogle} 
                  className="btn-ghost w-full h-12 flex items-center justify-center gap-3" 
                  disabled={loading}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>

                <p className="text-center text-sm mt-8 text-zinc-400">
                  {isRegister ? "Already have an account?" : "New to Tempo?"}{" "}
                  <button
                    type="button"
                    className="text-white font-medium hover:underline focus:outline-none"
                    onClick={() => setIsRegister(!isRegister)}
                  >
                    {isRegister ? "Sign in" : "Create an account"}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 relative z-10 bg-black/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[var(--accent-dim)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)] font-bold text-[10px]">
              T
            </div>
            <span className="font-semibold text-zinc-300">Tempo</span>
          </div>
          <p>© {new Date().getFullYear()} Tempo. Built with discipline.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
