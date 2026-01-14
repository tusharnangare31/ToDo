import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, googleProvider } from "../firebase";
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";

export default function Login() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ✅ Auto redirect if already logged in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) navigate("/app");
    });
    return () => unsub();
  }, [navigate]);

  // ✅ Google Login
  const handleGoogle = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
      navigate("/app");
    } catch (err) {
      console.log("Google login error:", err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Email login / register
  const handleEmail = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        if (!name.trim()) {
          alert("Please enter your name.");
          setLoading(false);
          return;
        }

        const userCred = await createUserWithEmailAndPassword(auth, email, password);

        // Save displayName
        await updateProfile(userCred.user, {
          displayName: name,
        });

        navigate("/app");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        navigate("/app");
      }
    } catch (err) {
      console.log("Email auth error:", err);

      // Friendly error messages
      if (err.code === "auth/email-already-in-use") alert("This email is already registered.");
      else if (err.code === "auth/invalid-credential") alert("Wrong email or password.");
      else if (err.code === "auth/weak-password") alert("Password must be at least 6 characters.");
      else alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      {/* background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-white/10 blur-[120px]" />
        <div className="absolute top-64 right-[-200px] w-[700px] h-[700px] rounded-full bg-white/5 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md card p-6">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">FullFlag Todo</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Plan with discipline • Execute with calm.
          </p>
        </div>

        {/* Email Form */}
        <form onSubmit={handleEmail} className="space-y-3">
          {isRegister && (
            <input
              className="input"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
            />
          )}

          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />

          <input
            className="input"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />

          <button className="btn-primary" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-[1px] bg-white/10 flex-1" />
          <span className="text-xs text-zinc-400">OR</span>
          <div className="h-[1px] bg-white/10 flex-1" />
        </div>

        {/* Google Button */}
        <button onClick={handleGoogle} className="btn-ghost w-full" disabled={loading}>
          Continue with Google
        </button>

        {/* Toggle */}
        <p className="text-center text-sm mt-5 text-zinc-400">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <span
            className="text-white cursor-pointer underline"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? "Login" : "Register"}
          </span>
        </p>

        <p className="text-center text-xs text-zinc-500 mt-3">
          Your tasks sync securely across all devices.
        </p>
      </div>
    </div>
  );
}
